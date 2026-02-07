#!/bin/bash
set -e

echo "Installing Node.js 22..."
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs

echo "Verifying Node.js version..."
node --version
npm --version

echo "Installing OpenClaw globally..."
sudo npm install -g openclaw@latest

echo "Verifying OpenClaw installation..."
which openclaw
openclaw --version

echo ""
echo "OpenClaw installed successfully!"
echo ""
echo "Next steps:"
echo "1. Run: openclaw onboard --install-daemon"
echo "2. Configure your API keys"
echo "3. Run: openclaw gateway --port 18789"
