/**
 * provision.js — DigitalOcean VM provisioning via doctl CLI
 *
 * Shells out to doctl for all cloud operations (no API SDK needed).
 * Supports: SSH key upload, droplet creation, IP retrieval.
 * AWS is stubbed for future implementation.
 */

import { execFileSync } from 'node:child_process';
import { connect, disconnect } from '../ssh.js';

/**
 * Check that doctl is installed and authenticated.
 * @throws {Error} If doctl is missing or not authenticated
 */
export function validateDoctlReady() {
  try {
    execFileSync('doctl', ['version'], { stdio: 'pipe' });
  } catch {
    throw new Error(
      'doctl CLI not found. Install: https://docs.digitalocean.com/reference/doctl/how-to/install/'
    );
  }

  try {
    execFileSync('doctl', ['account', 'get', '--output', 'json'], { stdio: 'pipe' });
  } catch {
    throw new Error(
      'doctl is not authenticated. Run: doctl auth init'
    );
  }
}

/**
 * Upload an SSH public key to DigitalOcean if not already present.
 *
 * @param {string} keyName - Name for the SSH key in DO
 * @param {string} pubKeyPath - Path to the public key file
 * @returns {string} SSH key ID in DigitalOcean
 */
export function ensureSshKeyUploaded(keyName, pubKeyPath) {
  // Check if key already exists
  const listOutput = execFileSync('doctl', [
    'compute', 'ssh-key', 'list', '--output', 'json',
  ], { encoding: 'utf-8' });

  const keys = JSON.parse(listOutput);
  const existing = keys.find((k) => k.name === keyName);

  if (existing) {
    return String(existing.id);
  }

  // Upload the key
  const importOutput = execFileSync('doctl', [
    'compute', 'ssh-key', 'import', keyName,
    '--public-key-file', pubKeyPath,
    '--output', 'json',
  ], { encoding: 'utf-8' });

  const imported = JSON.parse(importOutput);
  return String(imported[0].id);
}

/**
 * Create a DigitalOcean droplet and return its public IP.
 *
 * @param {Object} opts
 * @param {string} opts.name - Droplet name
 * @param {string} opts.region - DO region slug (e.g., "nyc3")
 * @param {string} opts.size - DO size slug (e.g., "s-2vcpu-4gb")
 * @param {string} opts.sshKeyId - SSH key ID to install
 * @param {string} opts.customerName - Customer identifier for tagging
 * @returns {{dropletId: string, ip: string}} Created droplet info
 */
export function createDroplet(opts) {
  const { name, region, size, sshKeyId, customerName } = opts;

  execFileSync('doctl', [
    'compute', 'droplet', 'create', name,
    '--image', 'ubuntu-24-04-x64',
    '--size', size,
    '--region', region,
    '--ssh-keys', sshKeyId,
    '--tag-names', `atomik,design-partner,customer:${customerName}`,
    '--wait',
    '--output', 'json',
  ], { stdio: 'pipe', timeout: 300_000 });

  // Fetch the droplet info (--wait doesn't always return full data)
  const listOutput = execFileSync('doctl', [
    'compute', 'droplet', 'list',
    '--tag-name', `customer:${customerName}`,
    '--output', 'json',
  ], { encoding: 'utf-8' });

  const droplets = JSON.parse(listOutput);
  const droplet = droplets.find((d) => d.name === name);

  if (!droplet) {
    throw new Error(`Droplet '${name}' was created but could not be found in list`);
  }

  const publicNet = droplet.networks?.v4?.find((n) => n.type === 'public');
  if (!publicNet) {
    throw new Error(`Droplet '${name}' has no public IPv4 address`);
  }

  return {
    dropletId: String(droplet.id),
    ip: publicNet.ip_address,
  };
}

/**
 * Wait for SSH to become available on a host.
 * Retries up to maxRetries times with retryInterval between attempts.
 *
 * @param {string} host - IP address to connect to
 * @param {string} privateKeyPath - SSH private key path
 * @param {Object} [options]
 * @param {string} [options.username='root'] - SSH username
 * @param {number} [options.maxRetries=30] - Maximum connection attempts
 * @param {number} [options.retryInterval=10000] - Ms between retries
 * @returns {Promise<void>}
 */
export async function waitForSsh(host, privateKeyPath, options = {}) {
  const username = options.username || 'root';
  const maxRetries = options.maxRetries || 30;
  const retryInterval = options.retryInterval || 10_000;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const conn = await connect(host, username, privateKeyPath, { timeout: 10_000 });
      disconnect(conn);
      return;
    } catch {
      if (attempt === maxRetries) {
        throw new Error(
          `SSH connection to ${host} failed after ${maxRetries} attempts (${Math.round(maxRetries * retryInterval / 1000)}s)`
        );
      }
      await new Promise((resolve) => setTimeout(resolve, retryInterval));
    }
  }
}

/**
 * Get the currently installed OpenClaw version from npm registry.
 * @returns {string} Version string (e.g., "1.2.3")
 */
export function getCurrentOpenclawVersion() {
  try {
    const output = execFileSync('npm', ['view', 'openclaw', 'version'], {
      encoding: 'utf-8',
      timeout: 15_000,
    });
    return output.trim();
  } catch {
    throw new Error(
      'Could not determine OpenClaw version from npm. Check your network connection.'
    );
  }
}
