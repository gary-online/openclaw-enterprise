#!/bin/bash
set -euo pipefail

# harden-vm.sh
# Comprehensive security hardening for the Phase 0 OpenClaw VM.
# Run as root or with sudo. Designed for Ubuntu 22.04+/25.10.

echo "=========================================="
echo "OpenClaw VM Security Hardening"
echo "=========================================="
echo ""

if [ "$(id -u)" -ne 0 ]; then
    echo "ERROR: This script must be run as root (use sudo)"
    exit 1
fi

# Step 1: UFW Firewall
echo "[Step 1/7] Configuring UFW firewall..."
apt-get install -y ufw
ufw default deny incoming
ufw default allow outgoing
# Allow SSH only from Tailscale subnet (100.64.0.0/10)
ufw allow from 100.64.0.0/10 to any port 22 proto tcp
ufw --force enable
echo "UFW configured: deny all incoming, SSH from Tailscale only"
echo ""

# Step 2: SSH Hardening
echo "[Step 2/7] Hardening SSH configuration..."
SSHD_CONFIG="/etc/ssh/sshd_config"
cp "$SSHD_CONFIG" "${SSHD_CONFIG}.bak.$(date +%Y%m%d)"

sed -i 's/^#\?PermitRootLogin.*/PermitRootLogin no/' "$SSHD_CONFIG"
sed -i 's/^#\?PasswordAuthentication.*/PasswordAuthentication no/' "$SSHD_CONFIG"
sed -i 's/^#\?PermitEmptyPasswords.*/PermitEmptyPasswords no/' "$SSHD_CONFIG"
sed -i 's/^#\?MaxAuthTries.*/MaxAuthTries 3/' "$SSHD_CONFIG"
sed -i 's/^#\?X11Forwarding.*/X11Forwarding no/' "$SSHD_CONFIG"
sed -i 's/^#\?LoginGraceTime.*/LoginGraceTime 30/' "$SSHD_CONFIG"

# Add settings if not present
grep -q '^LoginGraceTime' "$SSHD_CONFIG" || echo 'LoginGraceTime 30' >> "$SSHD_CONFIG"

systemctl reload sshd
echo "SSH hardened: no root login, key-only auth, MaxAuthTries 3"
echo ""

# Step 3: fail2ban
echo "[Step 3/7] Installing and configuring fail2ban..."
apt-get install -y fail2ban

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
echo "fail2ban configured: SSH jail active, 3 retries, 1h ban"
echo ""

# Step 4: Unattended Upgrades
echo "[Step 4/7] Configuring unattended security upgrades..."
apt-get install -y unattended-upgrades

cat > /etc/apt/apt.conf.d/20auto-upgrades <<'AUTOUPGRADE'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
APT::Periodic::AutocleanInterval "7";
AUTOUPGRADE

systemctl enable unattended-upgrades
echo "Unattended upgrades enabled: daily security patches"
echo ""

# Step 5: Audit Logging
echo "[Step 5/7] Installing and configuring auditd..."
apt-get install -y auditd

cat > /etc/audit/rules.d/openclaw.rules <<'AUDITRULES'
# Monitor SSH configuration changes
-w /etc/ssh/sshd_config -p wa -k sshd_config
-w /etc/ssh/ -p wa -k ssh_dir

# Monitor credential directory access
-w /home/gary/.openclaw/credentials/ -p rwa -k openclaw_credentials

# Monitor user/group changes
-w /etc/passwd -p wa -k passwd_changes
-w /etc/shadow -p wa -k shadow_changes

# Monitor sudo usage
-w /var/log/auth.log -p wa -k auth_log
AUDITRULES

systemctl enable auditd
systemctl restart auditd
echo "auditd configured: monitoring SSH, credentials, auth"
echo ""

# Step 6: sysctl Hardening
echo "[Step 6/7] Applying sysctl network hardening..."

cat > /etc/sysctl.d/99-openclaw-hardening.conf <<'SYSCTL'
# Disable IP forwarding
net.ipv4.ip_forward = 0
net.ipv6.conf.all.forwarding = 0

# Disable ICMP redirects
net.ipv4.conf.all.accept_redirects = 0
net.ipv4.conf.default.accept_redirects = 0
net.ipv6.conf.all.accept_redirects = 0
net.ipv6.conf.default.accept_redirects = 0
net.ipv4.conf.all.send_redirects = 0
net.ipv4.conf.default.send_redirects = 0

# Disable source routing
net.ipv4.conf.all.accept_source_route = 0
net.ipv4.conf.default.accept_source_route = 0
net.ipv6.conf.all.accept_source_route = 0
net.ipv6.conf.default.accept_source_route = 0

# Enable SYN cookies (SYN flood protection)
net.ipv4.tcp_syncookies = 1

# Log martian packets
net.ipv4.conf.all.log_martians = 1
net.ipv4.conf.default.log_martians = 1

# Ignore ICMP broadcast requests
net.ipv4.icmp_echo_ignore_broadcasts = 1

# Ignore bogus ICMP error responses
net.ipv4.icmp_ignore_bogus_error_responses = 1
SYSCTL

sysctl --system > /dev/null 2>&1
echo "sysctl hardened: no forwarding, no redirects, SYN cookies on"
echo ""

# Step 7: Disable unnecessary services
echo "[Step 7/7] Disabling unnecessary services..."
for svc in avahi-daemon cups bluetooth; do
    if systemctl is-enabled "$svc" 2>/dev/null | grep -q enabled; then
        systemctl disable --now "$svc"
        echo "  Disabled: $svc"
    fi
done

# Configure log rotation for OpenClaw logs
if [ -d /home/gary/.openclaw/logs ]; then
    cat > /etc/logrotate.d/openclaw <<'LOGROTATE'
/home/gary/.openclaw/logs/*.log {
    weekly
    rotate 4
    compress
    delaycompress
    missingok
    notifempty
    create 640 gary gary
}
LOGROTATE
    echo "  Log rotation configured for ~/.openclaw/logs/"
fi

echo ""
echo "=========================================="
echo "VM Hardening Complete!"
echo "=========================================="
echo ""
echo "Applied:"
echo "  - UFW firewall (SSH from Tailscale only)"
echo "  - SSH hardening (no root, key-only, MaxAuthTries 3)"
echo "  - fail2ban (SSH brute-force protection)"
echo "  - Unattended security upgrades"
echo "  - Audit logging (auditd)"
echo "  - sysctl network hardening"
echo "  - Disabled unnecessary services"
echo "  - Log rotation for OpenClaw"
echo ""
echo "Review:"
echo "  ufw status verbose"
echo "  fail2ban-client status sshd"
echo "  auditctl -l"
echo "  sysctl -a | grep net.ipv4.ip_forward"
echo ""
