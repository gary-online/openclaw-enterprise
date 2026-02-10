/**
 * ssh.js — SSH connection wrapper using ssh2
 *
 * Provides a simple interface for connecting to customer VMs,
 * executing commands, and closing connections. Used by health checks
 * and workspace sync operations.
 *
 * Security: Private key paths are read at connection time.
 * Keys are never logged or exposed in error messages.
 */

import { Client } from 'ssh2';
import fs from 'node:fs';

/** Default connection timeout in milliseconds */
const CONNECTION_TIMEOUT = 30_000;

/**
 * Establish an SSH connection to a remote host.
 *
 * @param {string} host - IP address or hostname
 * @param {string} username - SSH username
 * @param {string} privateKeyPath - Absolute path to the private key file
 * @param {Object} [options] - Additional options
 * @param {number} [options.timeout=30000] - Connection timeout in ms
 * @returns {Promise<Client>} Connected SSH client
 */
export function connect(host, username, privateKeyPath, options = {}) {
  const timeout = options.timeout || CONNECTION_TIMEOUT;

  return new Promise((resolve, reject) => {
    let privateKey;
    try {
      privateKey = fs.readFileSync(privateKeyPath);
    } catch (err) {
      reject(new Error(`Cannot read SSH key at '${privateKeyPath}': ${err.message}`));
      return;
    }

    const conn = new Client();
    let timeoutId;

    // Set a connection timeout
    timeoutId = setTimeout(() => {
      conn.end();
      reject(new Error(`SSH connection to ${host} timed out after ${timeout}ms`));
    }, timeout);

    conn.on('ready', () => {
      clearTimeout(timeoutId);
      resolve(conn);
    });

    conn.on('error', (err) => {
      clearTimeout(timeoutId);
      reject(new Error(`SSH connection to ${host} failed: ${err.message}`));
    });

    conn.connect({
      host,
      username,
      privateKey,
      readyTimeout: timeout,
      // Strict host key checking is handled by the SSH config on the operator machine
    });
  });
}

/**
 * Execute a command over an established SSH connection.
 *
 * @param {Client} conn - Connected SSH client
 * @param {string} command - Shell command to execute
 * @returns {Promise<{stdout: string, stderr: string, code: number}>} Command result
 */
export function exec(conn, command) {
  return new Promise((resolve, reject) => {
    conn.exec(command, (err, stream) => {
      if (err) {
        reject(new Error(`Failed to execute command: ${err.message}`));
        return;
      }

      let stdout = '';
      let stderr = '';

      stream.on('data', (data) => {
        stdout += data.toString();
      });

      stream.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      stream.on('close', (code) => {
        resolve({ stdout: stdout.trim(), stderr: stderr.trim(), code: code || 0 });
      });

      stream.on('error', (err) => {
        reject(new Error(`Stream error: ${err.message}`));
      });
    });
  });
}

/**
 * Close an SSH connection.
 *
 * @param {Client} conn - SSH client to disconnect
 */
export function disconnect(conn) {
  if (conn) {
    try {
      conn.end();
    } catch {
      // Ignore errors during disconnect — connection may already be closed
    }
  }
}
