/**
 * ssh.js — SSH connection wrapper using ssh2
 *
 * Provides a simple interface for connecting to customer VMs,
 * executing commands, transferring files via SFTP, and closing
 * connections. Used by health checks, deployments, and workspace sync.
 *
 * Security: Private key paths are read at connection time.
 * Keys are never logged or exposed in error messages.
 */

import { Client } from 'ssh2';
import fs from 'node:fs';
import path from 'node:path';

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

/**
 * Open an SFTP session on an established SSH connection.
 *
 * @param {Client} conn - Connected SSH client
 * @returns {Promise<import('ssh2').SFTPWrapper>} SFTP client
 */
export function sftp(conn) {
  return new Promise((resolve, reject) => {
    conn.sftp((err, sftpClient) => {
      if (err) {
        reject(new Error(`Failed to open SFTP session: ${err.message}`));
        return;
      }
      resolve(sftpClient);
    });
  });
}

/**
 * Upload a local file to a remote path via SFTP.
 *
 * @param {import('ssh2').SFTPWrapper} sftpClient - SFTP session
 * @param {string} localPath - Absolute path to local file
 * @param {string} remotePath - Absolute remote destination path
 * @param {Object} [options]
 * @param {number} [options.mode=0o644] - Remote file permissions
 * @returns {Promise<void>}
 */
export function upload(sftpClient, localPath, remotePath, options = {}) {
  const mode = options.mode || 0o644;

  return new Promise((resolve, reject) => {
    const readStream = fs.createReadStream(localPath);
    const writeStream = sftpClient.createWriteStream(remotePath, { mode });

    writeStream.on('close', () => resolve());
    writeStream.on('error', (err) =>
      reject(new Error(`SFTP upload failed (${remotePath}): ${err.message}`))
    );
    readStream.on('error', (err) =>
      reject(new Error(`Cannot read local file (${localPath}): ${err.message}`))
    );

    readStream.pipe(writeStream);
  });
}

/**
 * Upload a string as a file to a remote path via SFTP.
 *
 * @param {import('ssh2').SFTPWrapper} sftpClient - SFTP session
 * @param {string} content - File content to write
 * @param {string} remotePath - Absolute remote destination path
 * @param {Object} [options]
 * @param {number} [options.mode=0o644] - Remote file permissions
 * @returns {Promise<void>}
 */
export function uploadString(sftpClient, content, remotePath, options = {}) {
  const mode = options.mode || 0o644;

  return new Promise((resolve, reject) => {
    const writeStream = sftpClient.createWriteStream(remotePath, { mode });

    writeStream.on('close', () => resolve());
    writeStream.on('error', (err) =>
      reject(new Error(`SFTP upload failed (${remotePath}): ${err.message}`))
    );

    writeStream.end(content);
  });
}

/**
 * Download a remote file as a UTF-8 string via SFTP.
 *
 * @param {import('ssh2').SFTPWrapper} sftpClient - SFTP session
 * @param {string} remotePath - Absolute remote file path
 * @returns {Promise<string>} File content as a string
 */
export function downloadString(sftpClient, remotePath) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    const readStream = sftpClient.createReadStream(remotePath, { encoding: 'utf8' });

    readStream.on('data', (chunk) => {
      chunks.push(chunk);
    });

    readStream.on('end', () => {
      resolve(chunks.join(''));
    });

    readStream.on('error', (err) => {
      reject(new Error(`SFTP download failed (${remotePath}): ${err.message}`));
    });
  });
}

/**
 * Recursively upload a local directory to a remote path via SFTP.
 * Creates remote directories as needed.
 *
 * @param {import('ssh2').SFTPWrapper} sftpClient - SFTP session
 * @param {string} localDir - Absolute path to local directory
 * @param {string} remoteDir - Absolute remote directory path
 * @returns {Promise<void>}
 */
export async function uploadDir(sftpClient, localDir, remoteDir) {
  // Ensure remote directory exists
  await sftpMkdir(sftpClient, remoteDir);

  const entries = fs.readdirSync(localDir, { withFileTypes: true });

  for (const entry of entries) {
    const localPath = path.join(localDir, entry.name);
    const remotePath = `${remoteDir}/${entry.name}`;

    if (entry.isDirectory()) {
      await uploadDir(sftpClient, localPath, remotePath);
    } else if (entry.isFile()) {
      await upload(sftpClient, localPath, remotePath);
    }
  }
}

/**
 * Create a remote directory via SFTP, ignoring "already exists" errors.
 *
 * @param {import('ssh2').SFTPWrapper} sftpClient - SFTP session
 * @param {string} remotePath - Remote directory path to create
 * @returns {Promise<void>}
 */
function sftpMkdir(sftpClient, remotePath) {
  return new Promise((resolve, reject) => {
    sftpClient.mkdir(remotePath, (err) => {
      if (err && err.code !== 4) {
        // code 4 = SFTP_FAILURE, usually means directory already exists
        reject(new Error(`Failed to create remote directory '${remotePath}': ${err.message}`));
        return;
      }
      resolve();
    });
  });
}
