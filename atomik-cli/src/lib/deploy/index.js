/**
 * deploy/index.js — Deployment pipeline orchestrator
 *
 * Runs the 9-step deployment pipeline with ora spinners and audit logging.
 * On failure, saves partial customer JSON with status 'failed' and does NOT
 * auto-destroy the VM (manual cleanup preferred for debugging).
 */

import fs from 'node:fs';
import ora from 'ora';
import { log } from '../../utils/logger.js';
import { logAudit } from '../../utils/audit.js';
import { getConfig, saveCustomer } from '../config.js';
import { connect, exec, disconnect } from '../ssh.js';
import { generateSshKeypair } from './ssh-keygen.js';
import {
  validateDoctlReady,
  ensureSshKeyUploaded,
  createDroplet,
  waitForSsh,
  getCurrentOpenclawVersion,
} from './provision.js';
import { remoteInstall } from './remote-install.js';
import { remoteHarden } from './remote-harden.js';
import { remoteServiceSetup } from './remote-service.js';
import { remotePluginSetup } from './remote-plugins.js';
import { remoteWorkspaceDeploy } from './remote-workspace.js';
import { buildCustomerRecord } from './customer-json.js';
import { generateAccessInstructions } from './access-instructions.js';

const DEFAULT_PLUGINS = ['memory-core', 'slack'];

/**
 * Run the full deployment pipeline.
 *
 * @param {Object} config - Deployment configuration from prompts
 * @param {Object} [options]
 * @param {boolean} [options.dryRun=false] - Print plan without executing
 * @returns {Promise<Object>} Customer record
 */
export async function runDeployPipeline(config, options = {}) {
  if (options.dryRun) {
    return runDryRun(config);
  }

  const state = {
    sshKeyPath: null,
    sshPubKeyPath: null,
    sshFingerprint: null,
    ip: null,
    dropletId: null,
    openclawVersion: null,
    conn: null,
  };

  let spinner;

  try {
    // Step 1: Validate prerequisites
    spinner = ora('Validating prerequisites...').start();
    const atomikConfig = getConfig();
    if (!atomikConfig) {
      throw new Error('Atomik CLI not initialized. Run `atomik init` first.');
    }
    validateDoctlReady();
    state.openclawVersion = getCurrentOpenclawVersion();
    spinner.succeed(`Prerequisites validated (OpenClaw v${state.openclawVersion})`);
    logAudit('deploy:prerequisites', config.name, 'Validated doctl, OpenClaw version', 'success');

    // Step 2: Generate SSH keypair
    spinner = ora('Generating SSH keypair...').start();
    const keys = generateSshKeypair(config.name);
    state.sshKeyPath = keys.privateKeyPath;
    state.sshPubKeyPath = keys.publicKeyPath;
    state.sshFingerprint = keys.fingerprint;
    spinner.succeed(`SSH keypair generated (${keys.fingerprint.split(' ')[1] || 'ED25519'})`);
    logAudit('deploy:ssh-keygen', config.name, 'Generated ED25519 keypair', 'success');

    // Step 3: Provision VM
    spinner = ora(`Provisioning ${config.provider} VM (${config.region}, ${config.size})...`).start();
    const doKeyName = `atomik-${config.name}`;
    const sshKeyId = ensureSshKeyUploaded(doKeyName, state.sshPubKeyPath);
    const droplet = createDroplet({
      name: `atomik-${config.name}`,
      region: config.region,
      size: config.size,
      sshKeyId,
      customerName: config.name,
    });
    state.ip = droplet.ip;
    state.dropletId = droplet.dropletId;
    spinner.succeed(`VM provisioned: ${state.ip} (droplet ${state.dropletId})`);
    logAudit('deploy:provision', config.name, `VM ${state.ip} (${state.dropletId})`, 'success');

    // Step 4: Wait for SSH
    spinner = ora(`Waiting for SSH on ${state.ip}...`).start();
    await waitForSsh(state.ip, state.sshKeyPath);
    spinner.succeed('SSH is ready');
    logAudit('deploy:ssh-ready', config.name, `SSH available on ${state.ip}`, 'success');

    // Step 5: Install Node.js + OpenClaw (as root)
    spinner = ora(`Installing Node.js + OpenClaw v${state.openclawVersion}...`).start();
    state.conn = await connect(state.ip, 'root', state.sshKeyPath);
    const adminPubKey = fs.readFileSync(state.sshPubKeyPath, 'utf-8').trim();
    await remoteInstall(state.conn, {
      openclawVersion: state.openclawVersion,
      adminPubKey,
    });
    spinner.succeed('Node.js + OpenClaw installed, users created');
    logAudit('deploy:install', config.name, `OpenClaw v${state.openclawVersion} installed`, 'success');

    // Step 6: Harden VM
    spinner = ora('Applying security hardening...').start();
    await remoteHarden(state.conn);
    spinner.succeed('VM hardened (UFW, SSH, fail2ban, auditd, sysctl)');
    logAudit('deploy:harden', config.name, 'Security hardening applied', 'success');

    // Step 7: Configure systemd service
    spinner = ora('Configuring systemd service...').start();
    await remoteServiceSetup(state.conn);
    spinner.succeed('Systemd user service configured');
    logAudit('deploy:service', config.name, 'systemd user service configured', 'success');

    // Step 8: Deploy workspace
    spinner = ora('Deploying workspace template...').start();
    await remoteWorkspaceDeploy(state.conn, {
      templatePath: config.templatePath,
      customer: {
        name: config.name,
        displayName: config.displayName,
        contactName: config.contactName,
        contactEmail: config.contactEmail,
      },
    });
    spinner.succeed(`Workspace deployed (template: ${config.template})`);
    logAudit('deploy:workspace', config.name, `Template: ${config.template}`, 'success');

    // Step 9: Enable plugins + start gateway
    spinner = ora('Enabling plugins and starting gateway...').start();
    await remotePluginSetup(state.conn, { plugins: DEFAULT_PLUGINS });
    spinner.succeed(`Plugins enabled: ${DEFAULT_PLUGINS.join(', ')}`);
    logAudit('deploy:plugins', config.name, `Plugins: ${DEFAULT_PLUGINS.join(', ')}`, 'success');

    // Lock down root SSH (switch to prohibit → no)
    spinner = ora('Locking down root SSH access...').start();
    await exec(state.conn, "sed -i 's/^#\\?PermitRootLogin.*/PermitRootLogin no/' /etc/ssh/sshd_config && systemctl reload sshd");
    spinner.succeed('Root SSH login disabled');
    logAudit('deploy:lockdown', config.name, 'Root SSH disabled', 'success');

    // Disconnect root session
    disconnect(state.conn);
    state.conn = null;

    // Build and save customer record
    const customerRecord = buildCustomerRecord({
      name: config.name,
      displayName: config.displayName,
      contactName: config.contactName,
      contactEmail: config.contactEmail,
      contactRole: config.contactRole,
      ip: state.ip,
      dropletId: state.dropletId,
      provider: config.provider,
      region: config.region,
      size: config.size,
      sshKeyPath: state.sshKeyPath,
      sshKeyFingerprint: state.sshFingerprint,
      openclawVersion: state.openclawVersion,
      template: config.template,
      plugins: DEFAULT_PLUGINS,
      status: 'active',
    });

    saveCustomer(config.name, customerRecord);
    logAudit('deploy:complete', config.name, `Deployment complete: ${state.ip}`, 'success');

    // Print access instructions
    const instructions = generateAccessInstructions({
      customerName: config.name,
      displayName: config.displayName,
      ip: state.ip,
      sshKeyPath: state.sshKeyPath,
      openclawVersion: state.openclawVersion,
      template: config.template,
      plugins: DEFAULT_PLUGINS,
    });

    log.blank();
    console.log(instructions);

    return customerRecord;
  } catch (err) {
    if (spinner) spinner.fail(err.message);

    // Save partial customer record on failure
    if (state.ip || state.dropletId) {
      const partial = buildCustomerRecord({
        name: config.name,
        displayName: config.displayName,
        contactName: config.contactName,
        contactEmail: config.contactEmail,
        contactRole: config.contactRole,
        ip: state.ip || 'unknown',
        dropletId: state.dropletId || 'unknown',
        provider: config.provider,
        region: config.region,
        size: config.size,
        sshKeyPath: state.sshKeyPath || '',
        sshKeyFingerprint: state.sshFingerprint || '',
        openclawVersion: state.openclawVersion || 'unknown',
        template: config.template,
        plugins: DEFAULT_PLUGINS,
        status: 'failed',
      });
      saveCustomer(config.name, partial);
      log.warn(`Partial customer record saved with status 'failed'`);
      log.warn(`VM was NOT destroyed — investigate and clean up manually.`);
    }

    logAudit('deploy:failed', config.name, err.message, 'failure');
    throw err;
  } finally {
    if (state.conn) {
      disconnect(state.conn);
    }
  }
}

/**
 * Dry-run mode: prints what would happen without executing.
 *
 * @param {Object} config - Deployment configuration
 * @returns {Object} Simulated customer record
 */
function runDryRun(config) {
  log.header('Dry Run — No changes will be made');
  log.blank();

  const steps = [
    `1. Validate prerequisites (doctl, atomik init)`,
    `2. Generate SSH keypair at ~/.atomik/customers/${config.name}/ssh/id_ed25519`,
    `3. Provision ${config.provider} VM (${config.region}, ${config.size})`,
    `4. Wait for SSH to become available`,
    `5. Install Node.js 22 + OpenClaw (pinned version)`,
    `6. Harden VM (UFW, SSH, fail2ban, auditd, sysctl)`,
    `7. Configure systemd user service for openclaw`,
    `8. Deploy workspace (template: ${config.template})`,
    `9. Enable plugins (${DEFAULT_PLUGINS.join(', ')}), start gateway, lock down root`,
  ];

  for (const step of steps) {
    log.info(step);
  }

  log.blank();
  log.field('Customer', `${config.displayName} (${config.name})`);
  log.field('Contact', `${config.contactName} <${config.contactEmail}>`);
  log.field('Provider', `${config.provider} / ${config.region} / ${config.size}`);
  log.field('Template', config.template);
  log.field('SSH user', 'atomik-admin');
  log.field('Service user', 'openclaw');
  log.blank();
  log.success('Dry run complete — no resources were created');

  return { dryRun: true, config };
}
