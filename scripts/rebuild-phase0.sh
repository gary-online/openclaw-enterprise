#!/bin/bash
set -euo pipefail

echo "=========================================="
echo "OpenClaw Phase 0 - Fresh VM Setup"
echo "=========================================="
echo ""
echo "This script sets up a fresh Ubuntu VM for Phase 0:"
echo "  - Tailscale (VPN access)"
echo "  - Node.js 22 (runtime)"
echo "  - OpenClaw (npm package)"
echo "  - Directory structure"
echo ""
echo "No Docker required (Phase 0 runs bare-metal)."
echo ""

# Step 1: System update
echo "[Step 1/5] Updating system packages..."
sudo apt-get update
sudo apt-get upgrade -y
echo "System updated"
echo ""

# Step 2: Install Tailscale (download-then-execute)
echo "[Step 2/5] Installing Tailscale..."
TAILSCALE_SCRIPT=$(mktemp /tmp/tailscale-install-XXXXXX.sh)
curl -fsSL https://tailscale.com/install.sh -o "$TAILSCALE_SCRIPT"
chmod 600 "$TAILSCALE_SCRIPT"
sh "$TAILSCALE_SCRIPT"
rm -f "$TAILSCALE_SCRIPT"
echo "Tailscale installed"
echo ""

# Step 3: Install Node.js 22 (download-then-execute)
echo "[Step 3/5] Installing Node.js 22..."
NODESOURCE_SCRIPT=$(mktemp /tmp/nodesource-setup-XXXXXX.sh)
curl -fsSL https://deb.nodesource.com/setup_22.x -o "$NODESOURCE_SCRIPT"
chmod 600 "$NODESOURCE_SCRIPT"
sudo -E bash "$NODESOURCE_SCRIPT"
rm -f "$NODESOURCE_SCRIPT"
sudo apt-get install -y nodejs
echo "Node.js version: $(node --version)"
echo "npm version: $(npm --version)"
echo ""

# Step 4: Install OpenClaw
echo "[Step 4/5] Installing OpenClaw..."
sudo npm install -g openclaw@latest
echo "OpenClaw installed: $(openclaw --version)"
echo ""

# Step 5: Create directory structure
echo "[Step 5/5] Creating directory structure..."
mkdir -p ~/.openclaw/workspace
mkdir -p ~/.openclaw/credentials
mkdir -p ~/.openclaw/logs
chmod 700 ~/.openclaw/credentials
echo "Directories created (credentials dir: chmod 700)"
echo ""

echo "=========================================="
echo "Phase 0 Setup Complete!"
echo "=========================================="
echo ""
echo "Next steps:"
echo "  1. Authenticate Tailscale:  sudo tailscale up"
echo "  2. Note your Tailscale IP:  tailscale ip -4"
echo "  3. Install git + GitHub CLI:  sudo apt install git gh -y"
echo "  4. Authenticate GitHub:  gh auth login"
echo "  5. Clone workspace:  cd ~/.openclaw/workspace && gh repo clone gary-online/openclaw-enterprise ."
echo "  6. Create credentials:  nano ~/.openclaw/credentials/.env"
echo "     Add: ANTHROPIC_API_KEY=<your-anthropic-api-key>"
echo "  7. Secure credentials:  chmod 600 ~/.openclaw/credentials/.env"
echo "  8. Onboard OpenClaw:  openclaw onboard --install-daemon"
echo ""
