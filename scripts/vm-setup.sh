#!/bin/bash
set -euo pipefail

# Cleanup trap for temp files
TMPFILES=()
cleanup() { for f in "${TMPFILES[@]}"; do rm -f "$f"; done; }
trap cleanup EXIT INT TERM

echo "=========================================="
echo "OpenClaw VM Setup Script"
echo "=========================================="
echo ""
echo "NOTE: This script provides basic VM setup."
echo "For full Phase 0 setup, use rebuild-phase0.sh instead."
echo ""

# Step 1: Install Tailscale
echo "[Step 1/3] Installing Tailscale..."
TAILSCALE_SCRIPT=$(mktemp /tmp/tailscale-install-XXXXXX.sh)
TMPFILES+=("$TAILSCALE_SCRIPT")
curl -fsSL https://tailscale.com/install.sh -o "$TAILSCALE_SCRIPT"
chmod 600 "$TAILSCALE_SCRIPT"
sh "$TAILSCALE_SCRIPT"
rm -f "$TAILSCALE_SCRIPT"
echo "Tailscale installed"
echo ""

# Step 2: Install Node.js 22 (download-then-execute)
echo "[Step 2/3] Installing Node.js 22..."
NODESOURCE_SCRIPT=$(mktemp /tmp/nodesource-setup-XXXXXX.sh)
TMPFILES+=("$NODESOURCE_SCRIPT")
curl -fsSL https://deb.nodesource.com/setup_22.x -o "$NODESOURCE_SCRIPT"
chmod 600 "$NODESOURCE_SCRIPT"
sudo -E bash "$NODESOURCE_SCRIPT"
rm -f "$NODESOURCE_SCRIPT"
sudo apt-get install -y nodejs
echo "Node.js version: $(node --version)"
echo "npm version: $(npm --version)"
echo ""

# Step 3: Create directory structure
echo "[Step 3/3] Creating directory structure..."
mkdir -p ~/.openclaw/workspace
mkdir -p ~/.openclaw/credentials
mkdir -p ~/.openclaw/logs
chmod 700 ~/.openclaw/credentials
echo "Directories created"
echo ""

echo "=========================================="
echo "Setup Complete!"
echo "=========================================="
echo ""
echo "Next steps:"
echo "1. Authenticate Tailscale: sudo tailscale up"
echo "2. Install OpenClaw: sudo npm install -g openclaw@latest"
echo "3. Clone workspace repo to ~/.openclaw/workspace"
echo ""
