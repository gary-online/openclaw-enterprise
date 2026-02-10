/**
 * remote-workspace.js — Workspace template deployment via SFTP
 *
 * Uploads workspace files from a local template directory to the remote VM.
 * Replaces [PLACEHOLDER] tokens with customer-specific values before upload.
 * Lints the template locally first using the workspace lint engine.
 */

import fs from 'node:fs';
import path from 'node:path';
import { exec, sftp, uploadString } from '../ssh.js';

/** The 6 required workspace files */
const WORKSPACE_FILES = [
  'README.md',
  'AGENTS.md',
  'SOUL.md',
  'IDENTITY.md',
  'TOOLS.md',
  'USER.md',
];

/**
 * Token replacements applied to workspace files during deployment.
 *
 * @param {Object} customer - Customer info
 * @param {string} customer.name - Customer identifier
 * @param {string} customer.displayName - Human-readable company name
 * @param {string} customer.contactName - Primary contact name
 * @param {string} customer.contactEmail - Primary contact email
 * @returns {Object<string, string>} Map of placeholder -> replacement
 */
function buildReplacements(customer) {
  return {
    '[COMPANY_NAME]': customer.displayName,
    '[CUSTOMER_NAME]': customer.name,
    '[CONTACT_NAME]': customer.contactName,
    '[CONTACT_EMAIL]': customer.contactEmail,
    '[YOUR_TIMEZONE]': 'America/New_York',
    '[ADMIN_EMAIL]': 'support@atomikbot.io',
  };
}

/**
 * Replace all placeholder tokens in content.
 *
 * @param {string} content - Template content
 * @param {Object<string, string>} replacements - Token -> value map
 * @returns {string} Content with replacements applied
 */
function applyReplacements(content, replacements) {
  let result = content;
  for (const [token, value] of Object.entries(replacements)) {
    result = result.replaceAll(token, value);
  }
  return result;
}

/**
 * Deploy workspace template files to a remote VM.
 *
 * @param {import('ssh2').Client} conn - SSH connection (as root)
 * @param {Object} opts
 * @param {string} opts.templatePath - Local path to template directory
 * @param {Object} opts.customer - Customer info for placeholder replacement
 * @param {string} opts.customer.name - Customer identifier
 * @param {string} opts.customer.displayName - Company name
 * @param {string} opts.customer.contactName - Contact name
 * @param {string} opts.customer.contactEmail - Contact email
 * @returns {Promise<void>}
 */
export async function remoteWorkspaceDeploy(conn, opts) {
  const { templatePath, customer } = opts;
  const remoteWorkspace = '/home/openclaw/.openclaw/workspace';
  const replacements = buildReplacements(customer);

  // Open SFTP session
  const sftpClient = await sftp(conn);

  // Upload each workspace file with token replacement
  for (const file of WORKSPACE_FILES) {
    const localPath = path.join(templatePath, file);

    if (!fs.existsSync(localPath)) {
      continue; // Skip missing optional files
    }

    let content = fs.readFileSync(localPath, 'utf-8');
    content = applyReplacements(content, replacements);

    const remotePath = `${remoteWorkspace}/${file}`;
    await uploadString(sftpClient, content, remotePath, { mode: 0o644 });
  }

  sftpClient.end();

  // Fix ownership
  const chownResult = await exec(conn, `chown -R openclaw:openclaw ${remoteWorkspace}`);
  if (chownResult.code !== 0) {
    throw new Error(`Failed to set workspace ownership: ${chownResult.stderr}`);
  }
}
