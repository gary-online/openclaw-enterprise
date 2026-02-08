#!/bin/bash
set -euo pipefail

echo "=========================================="
echo "OpenClaw VM Setup Script"
echo "=========================================="
echo ""

# Step 3: Install Tailscale
echo "[Step 3/5] Installing Tailscale..."
TAILSCALE_SCRIPT=$(mktemp /tmp/tailscale-install-XXXXXX.sh)
curl -fsSL https://tailscale.com/install.sh -o "$TAILSCALE_SCRIPT"
chmod 600 "$TAILSCALE_SCRIPT"
sh "$TAILSCALE_SCRIPT"
rm -f "$TAILSCALE_SCRIPT"
echo "Tailscale installed"
echo ""

# Step 4: Install Docker
echo "[Step 4/5] Installing Docker..."
sudo apt-get update
DOCKER_SCRIPT=$(mktemp /tmp/docker-install-XXXXXX.sh)
curl -fsSL https://get.docker.com -o "$DOCKER_SCRIPT"
chmod 600 "$DOCKER_SCRIPT"
sudo sh "$DOCKER_SCRIPT"
rm -f "$DOCKER_SCRIPT"
sudo usermod -aG docker "$USER"
echo "Docker installed (you'll need to log out and back in for group changes)"
echo ""

# Step 5: Create directory structure
echo "[Step 5/5] Creating directory structure..."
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
echo "2. Log out and back in: exit, then run-openclaw-vm"
echo "3. Clone workspace (we'll do this next)"
echo ""
