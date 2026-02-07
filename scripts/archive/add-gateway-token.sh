#!/bin/bash
# Generate a random gateway token for OpenClaw
TOKEN=$(openssl rand -hex 32)
echo "" >> ~/.openclaw/credentials/.env
echo "# Gateway token for OpenClaw" >> ~/.openclaw/credentials/.env
echo "OPENCLAW_GATEWAY_TOKEN=$TOKEN" >> ~/.openclaw/credentials/.env
echo "Gateway token added!"
cat ~/.openclaw/credentials/.env
