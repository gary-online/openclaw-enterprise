#!/bin/bash
set -euo pipefail

# setup-openclaw-service.sh
# Creates a hardened systemd user service for the OpenClaw gateway.
# Run as the gary user (not root).

echo "=========================================="
echo "OpenClaw Systemd Service Setup"
echo "=========================================="
echo ""

CURRENT_USER=$(whoami)
if [ "$CURRENT_USER" = "root" ]; then
    echo "ERROR: Run this script as your normal user (gary), not root"
    exit 1
fi

# Find openclaw binary
OPENCLAW_BIN=$(which openclaw 2>/dev/null || true)
if [ -z "$OPENCLAW_BIN" ]; then
    echo "ERROR: openclaw not found in PATH. Install with: sudo npm install -g openclaw@latest"
    exit 1
fi
echo "Found openclaw at: $OPENCLAW_BIN"

# Create systemd user directory
SYSTEMD_DIR="$HOME/.config/systemd/user"
mkdir -p "$SYSTEMD_DIR"

# Create hardened systemd user unit
cat > "$SYSTEMD_DIR/openclaw-gateway.service" <<EOF
[Unit]
Description=OpenClaw Gateway Service
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
WorkingDirectory=%h/.openclaw
ExecStart=${OPENCLAW_BIN} gateway --port 18789
Restart=on-failure
RestartSec=5
Environment=HOME=%h

# Security hardening
ProtectSystem=strict
ProtectHome=read-only
ReadWritePaths=%h/.openclaw/logs
PrivateTmp=yes
NoNewPrivileges=yes
ProtectKernelTunables=yes
ProtectKernelModules=yes
ProtectControlGroups=yes
RestrictNamespaces=yes
RestrictSUIDSGID=yes
SystemCallFilter=@system-service

[Install]
WantedBy=default.target
EOF

echo "Created service unit: $SYSTEMD_DIR/openclaw-gateway.service"

# Reload systemd user daemon
systemctl --user daemon-reload

# Enable the service
systemctl --user enable openclaw-gateway.service
echo "Service enabled"

# Enable lingering so service runs without active login session
sudo loginctl enable-linger "$CURRENT_USER"
echo "Lingering enabled for $CURRENT_USER"

# Start the service
systemctl --user start openclaw-gateway.service
echo "Service started"

# Verify
echo ""
echo "=========================================="
echo "Service Setup Complete!"
echo "=========================================="
echo ""
echo "Status:"
systemctl --user status openclaw-gateway.service --no-pager || true
echo ""
echo "Commands:"
echo "  systemctl --user status openclaw-gateway   # Check status"
echo "  systemctl --user restart openclaw-gateway   # Restart"
echo "  systemctl --user stop openclaw-gateway      # Stop"
echo "  journalctl --user -u openclaw-gateway -f    # View logs"
echo ""
echo "Security directives applied:"
echo "  ProtectSystem=strict"
echo "  ProtectHome=read-only (write: ~/.openclaw/logs)"
echo "  PrivateTmp=yes"
echo "  NoNewPrivileges=yes"
echo "  ProtectKernelTunables=yes"
echo "  ProtectKernelModules=yes"
echo "  ProtectControlGroups=yes"
echo "  RestrictNamespaces=yes"
echo "  RestrictSUIDSGID=yes"
echo "  SystemCallFilter=@system-service"
echo ""
