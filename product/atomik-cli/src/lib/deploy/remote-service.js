/**
 * remote-service.js — Systemd user service setup for OpenClaw
 *
 * Creates a systemd user service for the openclaw user.
 * Uses safe directives only (no ProtectSystem/ProtectHome — not valid for user services).
 * Enables linger so the service starts on boot without a login session.
 */

import { exec, sftp, uploadString } from '../ssh.js';

const REMOTE_SCRIPT_PATH = '/tmp/atomik-service.sh';

/**
 * Build the service setup script.
 * @returns {string} Bash script content
 */
function buildServiceScript() {
  return `#!/bin/bash
set -euo pipefail

echo "=== Atomik: Configuring systemd user service ==="

OPENCLAW_USER="openclaw"
SERVICE_DIR="/home/\${OPENCLAW_USER}/.config/systemd/user"

# Create the systemd user service directory
mkdir -p "\${SERVICE_DIR}"

# Write the service unit file
cat > "\${SERVICE_DIR}/openclaw-gateway.service" <<'UNIT'
[Unit]
Description=OpenClaw Gateway Service
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
WorkingDirectory=/home/openclaw/.openclaw
ExecStart=/usr/bin/openclaw gateway --port 18789
Restart=on-failure
RestartSec=5

# Security (safe for user services — no ProtectSystem/ProtectHome)
NoNewPrivileges=yes
RestrictSUIDSGID=yes
LockPersonality=yes

[Install]
WantedBy=default.target
UNIT

chown -R "\${OPENCLAW_USER}:\${OPENCLAW_USER}" "/home/\${OPENCLAW_USER}/.config"

# Enable linger so service runs without login session
loginctl enable-linger "\${OPENCLAW_USER}"

# Enable the service (as the openclaw user)
su - "\${OPENCLAW_USER}" -c "XDG_RUNTIME_DIR=/run/user/\$(id -u openclaw) systemctl --user daemon-reload"
su - "\${OPENCLAW_USER}" -c "XDG_RUNTIME_DIR=/run/user/\$(id -u openclaw) systemctl --user enable openclaw-gateway"

echo "=== Service configured (not started — start after workspace is deployed) ==="
`;
}

/**
 * Configure the systemd user service on a remote VM.
 * Does NOT start the service — that happens after workspace deployment.
 *
 * @param {import('ssh2').Client} conn - SSH connection (as root)
 * @returns {Promise<void>}
 */
export async function remoteServiceSetup(conn) {
  const script = buildServiceScript();

  const sftpClient = await sftp(conn);
  await uploadString(sftpClient, script, REMOTE_SCRIPT_PATH, { mode: 0o700 });
  sftpClient.end();

  const result = await exec(conn, `bash ${REMOTE_SCRIPT_PATH} && rm -f ${REMOTE_SCRIPT_PATH}`);
  if (result.code !== 0) {
    throw new Error(`Service setup failed (exit code ${result.code}):\n${result.stderr}`);
  }
}
