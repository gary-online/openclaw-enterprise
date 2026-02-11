/**
 * init.js — One-time setup for the Atomik CLI
 *
 * Creates the ~/.atomik/ directory structure:
 *   ~/.atomik/
 *   +-- config.json       Global configuration (schemaVersion, admin info)
 *   +-- customers/        Per-customer JSON files
 *   +-- audit.log         Append-only audit trail
 *
 * Idempotent: warns if already initialized, never overwrites existing data.
 * Directory permissions set to 0700 (operator-only access).
 */

import fs from 'node:fs';
import path from 'node:path';
import { getAtomikDir, getConfig, saveConfig, getCustomersDir } from '../lib/config.js';
import { log } from '../utils/logger.js';
import { logAudit } from '../utils/audit.js';

/**
 * Register the `atomik init` command with Commander.
 * @param {import('commander').Command} program
 */
export function registerInitCommand(program) {
  program
    .command('init')
    .description('Initialize ~/.atomik/ directory structure (one-time setup)')
    .action(async () => {
      await runInit();
    });
}

/**
 * Execute the init command logic.
 */
async function runInit() {
  const atomikDir = getAtomikDir();
  const customersDir = getCustomersDir();
  const auditLogPath = path.join(atomikDir, 'audit.log');
  const configPath = path.join(atomikDir, 'config.json');

  log.header('Atomik CLI — Initialization');

  // Check if already initialized
  const existingConfig = getConfig();
  if (existingConfig) {
    log.warn(`Atomik is already initialized at ${atomikDir}`);
    log.info('Existing configuration will not be overwritten.');
    log.info('To start fresh, manually remove ~/.atomik/ and run init again.');
    return;
  }

  try {
    // Create the base directory with restricted permissions
    if (!fs.existsSync(atomikDir)) {
      fs.mkdirSync(atomikDir, { recursive: true, mode: 0o700 });
      log.success(`Created ${atomikDir} (permissions: 0700)`);
    } else {
      // Directory exists but no config — ensure permissions are correct
      fs.chmodSync(atomikDir, 0o700);
      log.info(`Directory ${atomikDir} already exists — permissions set to 0700`);
    }

    // Create customers directory
    if (!fs.existsSync(customersDir)) {
      fs.mkdirSync(customersDir, { recursive: true, mode: 0o700 });
      log.success('Created customers/ directory');
    }

    // Create config.json
    const config = {
      schemaVersion: 1,
      admin: {
        name: 'Gary',
      },
      createdAt: new Date().toISOString(),
    };
    saveConfig(config);
    log.success('Created config.json');

    // Create empty audit log
    if (!fs.existsSync(auditLogPath)) {
      fs.writeFileSync(auditLogPath, '', { mode: 0o600 });
      log.success('Created audit.log');
    }

    // Log the init action to the audit trail
    logAudit('init', null, 'Initialized ~/.atomik/ directory structure', 'success');

    // Print summary
    log.blank();
    log.header('Setup Complete');
    log.field('Config', configPath);
    log.field('Customers', customersDir);
    log.field('Audit log', auditLogPath);
    log.blank();
    log.info('Next steps:');
    log.info('  1. Add a customer JSON file to ~/.atomik/customers/');
    log.info('  2. Run `atomik health --all` to verify connectivity');
    log.info('  3. Run `atomik workspace lint` to validate workspace files');
  } catch (err) {
    log.error(`Initialization failed: ${err.message}`);
    logAudit('init', null, `Initialization failed: ${err.message}`, 'failure');
    process.exitCode = 1;
  }
}
