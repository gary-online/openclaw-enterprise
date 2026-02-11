/**
 * remote-install.js — Node.js + OpenClaw installation on remote VM
 *
 * Generates a bash script, uploads via SFTP, and executes it.
 * Installs a pinned OpenClaw version (never @latest in production).
 * Creates the openclaw service user and atomik-admin operator user.
 */

import { exec, sftp, uploadString } from '../ssh.js';

const REMOTE_SCRIPT_PATH = '/tmp/atomik-install.sh';

/**
 * Build the installation script.
 *
 * @param {Object} opts
 * @param {string} opts.openclawVersion - Pinned version to install (e.g., "1.2.3")
 * @param {string} opts.adminPubKey - Public key content for atomik-admin user
 * @returns {string} Bash script content
 */
function buildInstallScript(opts) {
  const { openclawVersion, adminPubKey } = opts;

  return `#!/bin/bash
set -euo pipefail

echo "=== Atomik: Installing Node.js + OpenClaw ==="

# Update system
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get upgrade -y -qq

# Install dependencies
apt-get install -y -qq git curl wget htop

# Install Node.js 22 (download-then-execute pattern)
NODESOURCE_SCRIPT=$(mktemp /tmp/nodesource-setup-XXXXXX.sh)
curl -fsSL https://deb.nodesource.com/setup_22.x -o "$NODESOURCE_SCRIPT"
chmod 600 "$NODESOURCE_SCRIPT"
bash "$NODESOURCE_SCRIPT"
rm -f "$NODESOURCE_SCRIPT"
apt-get install -y -qq nodejs

echo "Node.js version: $(node --version)"
echo "npm version: $(npm --version)"

# Install OpenClaw at pinned version
npm install -g openclaw@${openclawVersion}
echo "OpenClaw version: $(openclaw --version)"

# Create openclaw service user (runs the gateway)
if ! id openclaw &>/dev/null; then
  useradd -m -s /bin/bash openclaw
  echo "Created user: openclaw"
fi

# Create atomik-admin operator user (SSH access for management)
if ! id atomik-admin &>/dev/null; then
  useradd -m -s /bin/bash atomik-admin
  echo "Created user: atomik-admin"
fi

# Grant atomik-admin limited sudo for service management only
cat > /etc/sudoers.d/atomik-admin <<'SUDOERS'
# atomik-admin can manage openclaw services without password
atomik-admin ALL=(ALL) NOPASSWD: /usr/bin/systemctl start openclaw-*, /usr/bin/systemctl stop openclaw-*, /usr/bin/systemctl restart openclaw-*, /usr/bin/systemctl status openclaw-*, /usr/bin/journalctl -u openclaw-*
SUDOERS
chmod 440 /etc/sudoers.d/atomik-admin

# Set up SSH key for atomik-admin
mkdir -p /home/atomik-admin/.ssh
cat > /home/atomik-admin/.ssh/authorized_keys <<'AUTHKEYS'
${adminPubKey}
AUTHKEYS
chmod 700 /home/atomik-admin/.ssh
chmod 600 /home/atomik-admin/.ssh/authorized_keys
chown -R atomik-admin:atomik-admin /home/atomik-admin/.ssh

# Create OpenClaw directory structure for the service user
mkdir -p /home/openclaw/.openclaw/workspace
mkdir -p /home/openclaw/.openclaw/credentials
mkdir -p /home/openclaw/.openclaw/logs
chmod 700 /home/openclaw/.openclaw
chmod 700 /home/openclaw/.openclaw/credentials
chown -R openclaw:openclaw /home/openclaw/.openclaw

echo "=== Installation complete ==="
`;
}

/**
 * Install Node.js + OpenClaw on a remote VM.
 * Connects as root for system-level operations.
 *
 * @param {import('ssh2').Client} conn - SSH connection (as root)
 * @param {Object} opts
 * @param {string} opts.openclawVersion - Version to install
 * @param {string} opts.adminPubKey - Public key for atomik-admin
 * @returns {Promise<void>}
 */
export async function remoteInstall(conn, opts) {
  const script = buildInstallScript(opts);

  // Upload the script via SFTP
  const sftpClient = await sftp(conn);
  await uploadString(sftpClient, script, REMOTE_SCRIPT_PATH, { mode: 0o700 });
  sftpClient.end();

  // Execute and clean up
  const result = await exec(conn, `bash ${REMOTE_SCRIPT_PATH} && rm -f ${REMOTE_SCRIPT_PATH}`);
  if (result.code !== 0) {
    throw new Error(`Installation failed (exit code ${result.code}):\n${result.stderr}`);
  }
}
