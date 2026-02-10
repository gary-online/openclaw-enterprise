/**
 * remote-harden.js — Security hardening for customer VMs
 *
 * Applies the same hardening as scripts/harden-vm.sh but via SFTP+exec.
 * Includes: UFW, SSH hardening, fail2ban, unattended-upgrades,
 * sysctl network hardening, and auditd.
 */

import { exec, sftp, uploadString } from '../ssh.js';

const REMOTE_SCRIPT_PATH = '/tmp/atomik-harden.sh';

/**
 * Build the hardening script.
 * @returns {string} Bash script content
 */
function buildHardenScript() {
  return `#!/bin/bash
set -euo pipefail

echo "=== Atomik: Hardening VM ==="
export DEBIAN_FRONTEND=noninteractive

# --- UFW Firewall ---
apt-get install -y -qq ufw
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable
echo "UFW configured"

# --- SSH Hardening ---
SSHD_CONFIG="/etc/ssh/sshd_config"
cp "$SSHD_CONFIG" "\${SSHD_CONFIG}.bak.\$(date +%Y%m%d)" 2>/dev/null || true

sed -i 's/^#\\?PermitRootLogin.*/PermitRootLogin prohibit-password/' "$SSHD_CONFIG"
sed -i 's/^#\\?PasswordAuthentication.*/PasswordAuthentication no/' "$SSHD_CONFIG"
sed -i 's/^#\\?PermitEmptyPasswords.*/PermitEmptyPasswords no/' "$SSHD_CONFIG"
sed -i 's/^#\\?MaxAuthTries.*/MaxAuthTries 3/' "$SSHD_CONFIG"
sed -i 's/^#\\?X11Forwarding.*/X11Forwarding no/' "$SSHD_CONFIG"
sed -i 's/^#\\?LoginGraceTime.*/LoginGraceTime 30/' "$SSHD_CONFIG"
grep -q '^LoginGraceTime' "$SSHD_CONFIG" || echo 'LoginGraceTime 30' >> "$SSHD_CONFIG"

systemctl reload sshd
echo "SSH hardened"

# --- fail2ban ---
apt-get install -y -qq fail2ban

cat > /etc/fail2ban/jail.local <<'F2B'
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 3

[sshd]
enabled = true
port = ssh
filter = sshd
logpath = /var/log/auth.log
maxretry = 3
bantime = 3600
findtime = 600
F2B

systemctl enable fail2ban
systemctl restart fail2ban
echo "fail2ban configured"

# --- Unattended Upgrades ---
apt-get install -y -qq unattended-upgrades

cat > /etc/apt/apt.conf.d/20auto-upgrades <<'AUTOUPGRADE'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
APT::Periodic::AutocleanInterval "7";
AUTOUPGRADE

systemctl enable unattended-upgrades
echo "Unattended upgrades enabled"

# --- sysctl Network Hardening ---
cat > /etc/sysctl.d/99-atomik-hardening.conf <<'SYSCTL'
net.ipv4.ip_forward = 0
net.ipv6.conf.all.forwarding = 0
net.ipv4.conf.all.accept_redirects = 0
net.ipv4.conf.default.accept_redirects = 0
net.ipv6.conf.all.accept_redirects = 0
net.ipv6.conf.default.accept_redirects = 0
net.ipv4.conf.all.send_redirects = 0
net.ipv4.conf.default.send_redirects = 0
net.ipv4.conf.all.accept_source_route = 0
net.ipv4.conf.default.accept_source_route = 0
net.ipv6.conf.all.accept_source_route = 0
net.ipv6.conf.default.accept_source_route = 0
net.ipv4.tcp_syncookies = 1
net.ipv4.conf.all.log_martians = 1
net.ipv4.conf.default.log_martians = 1
net.ipv4.icmp_echo_ignore_broadcasts = 1
net.ipv4.icmp_ignore_bogus_error_responses = 1
SYSCTL

sysctl --system > /dev/null 2>&1
echo "sysctl hardened"

# --- auditd ---
apt-get install -y -qq auditd

cat > /etc/audit/rules.d/atomik.rules <<'AUDITRULES'
-w /etc/ssh/sshd_config -p wa -k sshd_config
-w /etc/ssh/ -p wa -k ssh_dir
-w /home/openclaw/.openclaw/credentials/ -p rwa -k openclaw_credentials
-w /etc/passwd -p wa -k passwd_changes
-w /etc/shadow -p wa -k shadow_changes
-w /var/log/auth.log -p wa -k auth_log
AUDITRULES

systemctl enable auditd
systemctl restart auditd
echo "auditd configured"

# --- Disable unnecessary services ---
for svc in avahi-daemon cups bluetooth; do
  if systemctl is-enabled "\$svc" 2>/dev/null | grep -q enabled; then
    systemctl disable --now "\$svc" 2>/dev/null || true
    echo "Disabled: \$svc"
  fi
done

# --- Log rotation for OpenClaw ---
cat > /etc/logrotate.d/openclaw <<'LOGROTATE'
/home/openclaw/.openclaw/logs/*.log {
    weekly
    rotate 4
    compress
    delaycompress
    missingok
    notifempty
    create 640 openclaw openclaw
}
LOGROTATE

echo "=== Hardening complete ==="
`;
}

/**
 * Apply security hardening to a remote VM.
 *
 * @param {import('ssh2').Client} conn - SSH connection (as root)
 * @returns {Promise<void>}
 */
export async function remoteHarden(conn) {
  const script = buildHardenScript();

  const sftpClient = await sftp(conn);
  await uploadString(sftpClient, script, REMOTE_SCRIPT_PATH, { mode: 0o700 });
  sftpClient.end();

  const result = await exec(conn, `bash ${REMOTE_SCRIPT_PATH} && rm -f ${REMOTE_SCRIPT_PATH}`);
  if (result.code !== 0) {
    throw new Error(`Hardening failed (exit code ${result.code}):\n${result.stderr}`);
  }
}
