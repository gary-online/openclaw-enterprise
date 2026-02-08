#!/bin/bash
set -euo pipefail

echo "=========================================="
echo "Cleaning up unnecessary Docker setup..."
echo "=========================================="

# Stop and remove Docker container
docker-compose down 2>/dev/null || true
docker stop openclaw 2>/dev/null || true
docker rm openclaw 2>/dev/null || true
docker rmi ghcr.io/openclaw/openclaw:latest 2>/dev/null || true

# Remove docker-compose.yml (not needed)
rm -f ~/docker-compose.yml

echo "Docker cleanup complete"
echo ""

echo "=========================================="
echo "Installing Node.js 22 and OpenClaw..."
echo "=========================================="

# Install Node.js 22 (download first, then execute)
NODESOURCE_SCRIPT=$(mktemp /tmp/nodesource-setup-XXXXXX.sh)
curl -fsSL https://deb.nodesource.com/setup_22.x -o "$NODESOURCE_SCRIPT"
chmod 600 "$NODESOURCE_SCRIPT"
sudo -E bash "$NODESOURCE_SCRIPT"
rm -f "$NODESOURCE_SCRIPT"
sudo apt-get install -y nodejs

echo "Node.js version: $(node --version)"
echo "npm version: $(npm --version)"
echo ""

# Install OpenClaw
sudo npm install -g openclaw@latest

echo "OpenClaw installed: $(openclaw --version)"
echo ""

echo "=========================================="
echo "Setup complete!"
echo "=========================================="
echo ""
echo "Directories preserved:"
echo "  ~/.openclaw/workspace (your repo)"
echo "  ~/.openclaw/credentials (your .env)"
echo ""
echo "Next step: openclaw onboard --install-daemon"
