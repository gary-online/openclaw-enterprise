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
echo "  - VM security hardening"
echo "  - Hardened systemd service"
echo ""

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Cleanup trap for temp files
TMPFILES=()
cleanup() { for f in "${TMPFILES[@]}"; do rm -f "$f"; done; }
trap cleanup EXIT INT TERM

# Step 1: System update
echo "[Step 1/7] Updating system packages..."
sudo apt-get update
sudo apt-get upgrade -y
echo "System updated"
echo ""

# Step 2: Install Tailscale (download-then-execute)
echo "[Step 2/7] Installing Tailscale..."
TAILSCALE_SCRIPT=$(mktemp /tmp/tailscale-install-XXXXXX.sh)
TMPFILES+=("$TAILSCALE_SCRIPT")
curl -fsSL https://tailscale.com/install.sh -o "$TAILSCALE_SCRIPT"
chmod 600 "$TAILSCALE_SCRIPT"
sh "$TAILSCALE_SCRIPT"
rm -f "$TAILSCALE_SCRIPT"
echo "Tailscale installed"
echo ""

# Step 3: Install Node.js 22 (download-then-execute)
echo "[Step 3/7] Installing Node.js 22..."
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

# Step 4: Install OpenClaw
echo "[Step 4/7] Installing OpenClaw..."
sudo npm install -g openclaw@latest
echo "OpenClaw installed: $(openclaw --version)"
echo ""

# Step 5: Create directory structure
echo "[Step 5/7] Creating directory structure..."
mkdir -p ~/.openclaw/workspace
mkdir -p ~/.openclaw/credentials
mkdir -p ~/.openclaw/logs
chmod 700 ~/.openclaw/credentials
echo "Directories created (credentials dir: chmod 700)"
echo ""

# Step 6: Harden VM
echo "[Step 6/7] Running VM security hardening..."
if [ -f "$SCRIPT_DIR/harden-vm.sh" ]; then
    sudo bash "$SCRIPT_DIR/harden-vm.sh"
else
    echo "WARNING: harden-vm.sh not found at $SCRIPT_DIR/harden-vm.sh"
    echo "  Run it manually after setup: sudo bash scripts/harden-vm.sh"
fi
echo ""

# Step 7: Setup hardened systemd service
echo "[Step 7/7] Setting up hardened systemd service..."
if [ -f "$SCRIPT_DIR/setup-openclaw-service.sh" ]; then
    echo "Service script found. Run it after onboarding:"
    echo "  bash $SCRIPT_DIR/setup-openclaw-service.sh"
else
    echo "WARNING: setup-openclaw-service.sh not found at $SCRIPT_DIR/"
    echo "  Run it manually after onboarding."
fi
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
echo "     Add: OPENROUTER_API_KEY=<your-key> (or ANTHROPIC_API_KEY=<your-key>)"
echo "  7. Secure credentials:  chmod 600 ~/.openclaw/credentials/.env"
echo "  8. Onboard OpenClaw:  openclaw onboard --install-daemon"
echo "  9. Setup service:  bash scripts/setup-openclaw-service.sh"
echo ""
