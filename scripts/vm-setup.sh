#!/bin/bash
set -e

echo "=========================================="
echo "OpenClaw VM Setup Script"
echo "=========================================="
echo ""

# Step 3: Install Tailscale
echo "[Step 3/5] Installing Tailscale..."
curl -fsSL https://tailscale.com/install.sh | sh
echo "✓ Tailscale installed"
echo ""

# Step 4: Install Docker
echo "[Step 4/5] Installing Docker..."
sudo apt-get update
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
rm get-docker.sh
sudo usermod -aG docker $USER
echo "✓ Docker installed (you'll need to log out and back in for group changes)"
echo ""

# Step 5: Create directory structure
echo "[Step 5/5] Creating directory structure..."
mkdir -p ~/.openclaw/workspace
mkdir -p ~/.openclaw/credentials
mkdir -p ~/.openclaw/logs
echo "✓ Directories created"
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
