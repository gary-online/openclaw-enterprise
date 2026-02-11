/**
 * ssh-keygen.js — Per-customer SSH keypair generation
 *
 * Generates ED25519 keypairs for each customer, stored at:
 *   ~/.atomik/customers/<name>/ssh/id_ed25519
 *
 * Keys are used by the operator to SSH into customer VMs.
 * Private keys get mode 0600, parent directory 0700.
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { getCustomersDir } from '../config.js';

/**
 * Generate an ED25519 SSH keypair for a customer.
 *
 * @param {string} customerName - Lowercase customer identifier
 * @returns {{privateKeyPath: string, publicKeyPath: string, fingerprint: string}}
 */
export function generateSshKeypair(customerName) {
  const sshDir = path.join(getCustomersDir(), customerName, 'ssh');
  const keyPath = path.join(sshDir, 'id_ed25519');
  const pubKeyPath = `${keyPath}.pub`;

  // Create the SSH directory with restricted permissions
  fs.mkdirSync(sshDir, { recursive: true, mode: 0o700 });

  // Check if key already exists
  if (fs.existsSync(keyPath)) {
    throw new Error(
      `SSH key already exists at ${keyPath}. Remove it manually to regenerate.`
    );
  }

  // Generate the keypair
  execFileSync('ssh-keygen', [
    '-t', 'ed25519',
    '-f', keyPath,
    '-N', '',
    '-C', `atomik-${customerName}`,
  ], { stdio: 'pipe' });

  // Ensure private key has correct permissions
  fs.chmodSync(keyPath, 0o600);

  // Read the fingerprint
  const fingerprint = execFileSync('ssh-keygen', [
    '-l', '-f', keyPath,
  ], { encoding: 'utf-8' }).trim();

  return {
    privateKeyPath: keyPath,
    publicKeyPath: pubKeyPath,
    fingerprint,
  };
}
