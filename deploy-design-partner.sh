#!/bin/bash
# deploy-design-partner.sh
# Automated deployment script for OpenClaw design partner instances
# Usage: ./deploy-design-partner.sh <customer_name> <customer_email> [cloud_provider]
#
# This script:
# 1. Provisions a cloud VM (Digital Ocean or AWS)
# 2. Installs Docker and dependencies
# 3. Deploys OpenClaw container
# 4. Clones and customizes workspace template
# 5. Sets up networking and SSL
# 6. Generates access instructions
# 7. Emails customer with setup details

set -euo pipefail

# Color output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check arguments
if [ $# -lt 2 ]; then
    log_error "Usage: $0 <customer_name> <customer_email> [cloud_provider]"
    echo ""
    echo "Arguments:"
    echo "  customer_name    Lowercase, no spaces (e.g., 'acmecorp')"
    echo "  customer_email   Customer's email for notifications"
    echo "  cloud_provider   'digitalocean' or 'aws' (default: digitalocean)"
    echo ""
    echo "Example:"
    echo "  $0 acmecorp john@acme.com digitalocean"
    exit 1
fi

CUSTOMER_NAME=$1
CUSTOMER_EMAIL=$2
CLOUD_PROVIDER=${3:-digitalocean}

# Validate customer name (lowercase, alphanumeric, hyphens only)
if ! [[ "$CUSTOMER_NAME" =~ ^[a-z0-9-]+$ ]]; then
    log_error "Customer name must be lowercase alphanumeric with hyphens only"
    exit 1
fi

# Validate email
if ! [[ "$CUSTOMER_EMAIL" =~ ^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$ ]]; then
    log_error "Invalid email address"
    exit 1
fi

# Configuration
# Pin to a specific version tag - update this when upgrading
OPENCLAW_VERSION="${OPENCLAW_VERSION:-1.0.0}"
OPENCLAW_IMAGE="ghcr.io/openclaw/openclaw:${OPENCLAW_VERSION}"
VM_SIZE_DO="s-2vcpu-4gb"  # Digital Ocean size
VM_SIZE_AWS="t3.medium"    # AWS size
REGION_DO="nyc3"           # Digital Ocean region
REGION_AWS="us-east-1"     # AWS region
SUBDOMAIN="${CUSTOMER_NAME}.openclaw.io"

log_info "=========================================="
log_info "OpenClaw Design Partner Deployment"
log_info "=========================================="
log_info "Customer: $CUSTOMER_NAME"
log_info "Email: $CUSTOMER_EMAIL"
log_info "Provider: $CLOUD_PROVIDER"
log_info "Subdomain: $SUBDOMAIN"
log_info "=========================================="
echo ""

# Confirmation prompt
read -p "Proceed with deployment? (yes/no): " CONFIRM
if [ "$CONFIRM" != "yes" ]; then
    log_warning "Deployment cancelled"
    exit 0
fi

# Create deployment directory
DEPLOY_DIR="design-partners/${CUSTOMER_NAME}"
mkdir -p "$DEPLOY_DIR"

log_info "Created deployment directory: $DEPLOY_DIR"

# Step 1: Provision Cloud VM
log_info "Step 1: Provisioning cloud VM..."

if [ "$CLOUD_PROVIDER" = "digitalocean" ]; then
    # Check for doctl CLI
    if ! command -v doctl &> /dev/null; then
        log_error "doctl CLI not found. Install: https://docs.digitalocean.com/reference/doctl/how-to/install/"
        exit 1
    fi

    # Create SSH key if not exists
    SSH_KEY_NAME="openclaw-deploy-key"
    SSH_KEY_PATH="$HOME/.ssh/${SSH_KEY_NAME}"

    if [ ! -f "$SSH_KEY_PATH" ]; then
        log_info "Generating SSH key..."
        ssh-keygen -t ed25519 -f "$SSH_KEY_PATH" -N "" -C "openclaw-deploy"
    fi

    # Upload SSH key to DO if not already uploaded
    if ! doctl compute ssh-key list | grep -q "$SSH_KEY_NAME"; then
        log_info "Uploading SSH key to Digital Ocean..."
        doctl compute ssh-key import "$SSH_KEY_NAME" --public-key-file "${SSH_KEY_PATH}.pub"
    fi

    # Get SSH key ID
    SSH_KEY_ID=$(doctl compute ssh-key list --format ID,Name --no-header | grep "$SSH_KEY_NAME" | awk '{print $1}')

    # Create droplet
    log_info "Creating Digital Ocean droplet..."
    DROPLET_NAME="openclaw-${CUSTOMER_NAME}"

    doctl compute droplet create "$DROPLET_NAME" \
        --image ubuntu-22-04-x64 \
        --size "$VM_SIZE_DO" \
        --region "$REGION_DO" \
        --ssh-keys "$SSH_KEY_ID" \
        --tag-names "openclaw,design-partner,customer:${CUSTOMER_NAME}" \
        --wait

    # Get droplet IP
    VM_IP=$(doctl compute droplet list --format Name,PublicIPv4 --no-header | grep "$DROPLET_NAME" | awk '{print $2}')

    if [ -z "$VM_IP" ]; then
        log_error "Failed to get droplet IP address"
        exit 1
    fi

    log_success "Droplet created: $VM_IP"

elif [ "$CLOUD_PROVIDER" = "aws" ]; then
    # Check for aws CLI
    if ! command -v aws &> /dev/null; then
        log_error "aws CLI not found. Install: https://aws.amazon.com/cli/"
        exit 1
    fi

    log_warning "AWS deployment not fully implemented yet"
    log_warning "Please use 'digitalocean' provider for now"
    exit 1

    # TODO: Implement AWS EC2 deployment
    # - Create security group
    # - Launch EC2 instance
    # - Get public IP
    # - Configure IAM role if needed

else
    log_error "Unknown cloud provider: $CLOUD_PROVIDER"
    log_error "Supported providers: digitalocean, aws"
    exit 1
fi

# Save VM info
cat > "${DEPLOY_DIR}/vm-info.txt" <<EOF
Customer: $CUSTOMER_NAME
Email: $CUSTOMER_EMAIL
Provider: $CLOUD_PROVIDER
VM Name: openclaw-${CUSTOMER_NAME}
VM IP: $VM_IP
Subdomain: $SUBDOMAIN
Deployed: $(date)
EOF

log_success "VM provisioned: $VM_IP"

# Step 2: Wait for SSH to be available
log_info "Step 2: Waiting for SSH to be available..."
MAX_RETRIES=30
RETRY_COUNT=0

while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
    if ssh -o StrictHostKeyChecking=accept-new -o ConnectTimeout=5 -i "$SSH_KEY_PATH" root@"$VM_IP" "echo 'SSH ready'" &> /dev/null; then
        log_success "SSH is ready"
        break
    fi
    RETRY_COUNT=$((RETRY_COUNT + 1))
    log_info "Waiting for SSH... (attempt $RETRY_COUNT/$MAX_RETRIES)"
    sleep 10
done

if [ $RETRY_COUNT -eq $MAX_RETRIES ]; then
    log_error "SSH connection timed out"
    exit 1
fi

# Step 3: Install Docker and dependencies
log_info "Step 3: Installing Docker and dependencies..."

ssh -i "$SSH_KEY_PATH" root@"$VM_IP" <<'REMOTE_INSTALL'
set -euo pipefail

# Update system
apt-get update
apt-get upgrade -y

# Install Docker (download first, then execute)
curl -fsSL https://get.docker.com -o /tmp/get-docker.sh
chmod 600 /tmp/get-docker.sh
sh /tmp/get-docker.sh
rm -f /tmp/get-docker.sh

# Install Docker Compose
apt-get install -y docker-compose

# Install other dependencies
apt-get install -y git curl wget htop ufw

# Configure firewall
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

# Create openclaw user with UID 1001 (matches container user)
useradd -m -s /bin/bash -u 1001 openclaw
usermod -aG docker openclaw

# Create directory structure with restricted permissions
mkdir -p /home/openclaw/.openclaw/workspace
mkdir -p /home/openclaw/.openclaw/credentials
mkdir -p /home/openclaw/.openclaw/logs
chmod 700 /home/openclaw/.openclaw/credentials
chown -R openclaw:openclaw /home/openclaw/.openclaw

# Disable SSH root login and password auth
sed -i 's/^#\?PermitRootLogin.*/PermitRootLogin prohibit-password/' /etc/ssh/sshd_config
sed -i 's/^#\?PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config
systemctl reload sshd

echo "Installation complete"
REMOTE_INSTALL

log_success "Docker and dependencies installed"

# Step 4: Deploy OpenClaw container
log_info "Step 4: Deploying OpenClaw container..."

# Create docker-compose.yml using secure temp file
COMPOSE_TMPFILE=$(mktemp /tmp/openclaw-compose-XXXXXX.yml)
chmod 600 "$COMPOSE_TMPFILE"
cat > "$COMPOSE_TMPFILE" <<EOF
version: '3.8'

services:
  openclaw:
    image: ${OPENCLAW_IMAGE}
    container_name: openclaw
    restart: unless-stopped
    user: "1001:1001"
    read_only: true
    tmpfs:
      - /tmp:size=100M
    volumes:
      - /home/openclaw/.openclaw/workspace:/workspace
      - /home/openclaw/.openclaw/credentials:/credentials:ro
      - /home/openclaw/.openclaw/logs:/logs
    environment:
      - OPENCLAW_WORKSPACE=/workspace
      - OPENCLAW_CREDENTIALS=/credentials
    ports:
      - "127.0.0.1:18789:18789"
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
    security_opt:
      - no-new-privileges:true
EOF

# Copy docker-compose.yml to VM
scp -i "$SSH_KEY_PATH" "$COMPOSE_TMPFILE" root@"$VM_IP":/home/openclaw/docker-compose.yml
rm -f "$COMPOSE_TMPFILE"

# Start OpenClaw container
ssh -i "$SSH_KEY_PATH" root@"$VM_IP" <<'REMOTE_DEPLOY'
set -e
cd /home/openclaw
docker-compose pull
docker-compose up -d
docker ps
echo "OpenClaw container started"
REMOTE_DEPLOY

log_success "OpenClaw container deployed"

# Step 5: Clone and customize workspace template
log_info "Step 5: Setting up workspace from template..."

# Create customization script using secure temp file
WORKSPACE_TMPFILE=$(mktemp /tmp/openclaw-workspace-XXXXXX.sh)
chmod 600 "$WORKSPACE_TMPFILE"
cat > "$WORKSPACE_TMPFILE" <<'WORKSPACE_SCRIPT'
#!/bin/bash
set -e

cd /home/openclaw/.openclaw/workspace

# Clone template (in real scenario, this would be from GitHub)
# For now, create basic structure
mkdir -p .git

# Create basic workspace files (these would come from workspace-template/)
cat > AGENTS.md <<'AGENTS'
# AGENTS.md

> **Note:** This is a customized workspace for your organization. These agent definitions control how OpenClaw behaves.

## Active Agents

### EmailTriageAgent
**Role:** Automatically triage and respond to incoming emails

**Responsibilities:**
- Check inbox every 15 minutes
- Archive newsletters and promotional emails
- Flag urgent messages for review
- Draft responses to common inquiries
- Categorize by priority

**Tools:** Email (IMAP/SMTP)

**Status:** Active

---

*Add more agents as needed during onboarding*
AGENTS

cat > SOUL.md <<'SOUL'
# SOUL.md

> **Note:** This defines the personality and communication style of your AI assistant.

## Communication Style
- **Tone:** Professional but friendly
- **Verbosity:** Concise (get to the point)
- **Proactivity:** Moderate (ask before major actions)

## Core Values
1. **Accuracy over speed:** Double-check before sending
2. **Privacy:** Never share sensitive information
3. **Transparency:** Always explain what you did

## Decision Making
- When uncertain, ask the user
- Prefer safe defaults
- Learn from corrections
SOUL

cat > IDENTITY.md <<'IDENTITY'
# IDENTITY.md

> **Note:** This defines who the AI represents and its role.

## Role
AI-powered business automation assistant

## Relationship to User
Executive assistant / workflow automation system

## Access Philosophy
- Granted access to email, chat, and business tools
- Expected to act autonomously within defined rules
- Should escalate when uncertain

## Boundaries
- Cannot make financial commitments
- Cannot delete critical data without confirmation
- Cannot share confidential information externally
IDENTITY

cat > TOOLS.md <<'TOOLS'
# TOOLS.md

> **Note:** This lists available integrations and how to use them.

## Available Tools

### Email
- **Type:** IMAP/SMTP
- **Status:** To be configured
- **Credentials:** In /credentials/.env

### Claude API
- **Type:** Language Model
- **Status:** To be configured
- **Credentials:** In /credentials/.env

*More tools to be added during onboarding*
TOOLS

cat > USER.md <<'USER'
# USER.md

> **Note:** Information about your team and preferences.

## Team Information
*To be filled during onboarding*

## Working Hours
*To be configured*

## Priorities
*To be defined*

## Communication Preferences
*To be set*
USER

cat > README.md <<'README'
# OpenClaw Workspace

This is your customized OpenClaw workspace.

## What's Here
- `AGENTS.md` - Your AI agent definitions
- `SOUL.md` - Communication style and personality
- `IDENTITY.md` - Role and boundaries
- `TOOLS.md` - Available integrations
- `USER.md` - Information about your team

## How to Customize
Edit these files to change how OpenClaw behaves. Changes take effect after container restart.

## Support
Contact: gary@openclaw.io
README

chown -R openclaw:openclaw /home/openclaw/.openclaw
echo "Workspace initialized"
WORKSPACE_SCRIPT

# Copy and execute workspace setup
scp -i "$SSH_KEY_PATH" "$WORKSPACE_TMPFILE" root@"$VM_IP":/tmp/setup-workspace.sh
ssh -i "$SSH_KEY_PATH" root@"$VM_IP" "bash /tmp/setup-workspace.sh && rm -f /tmp/setup-workspace.sh"
rm -f "$WORKSPACE_TMPFILE"

log_success "Workspace initialized"

# Step 6: Set up credentials template
log_info "Step 6: Creating credentials template..."

ssh -i "$SSH_KEY_PATH" root@"$VM_IP" <<'REMOTE_CREDS'
cat > /home/openclaw/.openclaw/credentials/.env.template <<'ENVTEMPLATE'
# OpenClaw Credentials
# Copy this to .env and fill in your API keys
# IMPORTANT: Never commit this file to version control

# Required: Claude API key
ANTHROPIC_API_KEY=<your-anthropic-api-key>

# Optional: Email configuration
EMAIL_IMAP_SERVER=imap.gmail.com
EMAIL_IMAP_PORT=993
EMAIL_SMTP_SERVER=smtp.gmail.com
EMAIL_SMTP_PORT=587
EMAIL_ADDRESS=<your-email-address>
EMAIL_PASSWORD=<your-app-password>

# Optional: Slack integration
SLACK_BOT_TOKEN=<your-slack-bot-token>
SLACK_SIGNING_SECRET=<your-slack-signing-secret>

# Optional: Other integrations
BRAVE_API_KEY=<your-brave-api-key>
GOOGLE_SHEETS_CREDENTIALS=/credentials/google-credentials.json
ENVTEMPLATE

chown openclaw:openclaw /home/openclaw/.openclaw/credentials/.env.template
echo "Credentials template created"
REMOTE_CREDS

log_success "Credentials template created"

# Step 7: Configure networking and SSL (basic setup)
log_info "Step 7: Setting up networking..."

# In production, you'd configure:
# - DNS A record for $SUBDOMAIN pointing to $VM_IP
# - Nginx reverse proxy
# - Let's Encrypt SSL certificate
# - Firewall rules

log_warning "DNS and SSL setup is manual for now"
log_warning "You'll need to:"
log_warning "  1. Add DNS A record: $SUBDOMAIN -> $VM_IP"
log_warning "  2. Configure Nginx + Let's Encrypt (see docs/DEPLOYMENT.md)"

# Step 8: Generate access instructions
log_info "Step 8: Generating access instructions..."

ACCESS_INSTRUCTIONS="${DEPLOY_DIR}/access-instructions.txt"

cat > "$ACCESS_INSTRUCTIONS" <<EOF
========================================
OpenClaw Access Instructions
========================================

Customer: $CUSTOMER_NAME
Deployed: $(date)

VM ACCESS
---------
IP Address: $VM_IP
SSH Command: ssh -i ~/.ssh/openclaw-deploy-key openclaw@$VM_IP
Subdomain (when DNS configured): https://$SUBDOMAIN

NEXT STEPS
----------
1. Configure DNS:
   - Add A record: $SUBDOMAIN -> $VM_IP
   - Wait 5-10 minutes for propagation

2. Set up credentials:
   - SSH to the VM
   - Copy template: cp /home/openclaw/.openclaw/credentials/.env.template /home/openclaw/.openclaw/credentials/.env
   - Edit: nano /home/openclaw/.openclaw/credentials/.env
   - Add your Claude API key (required)
   - Add other credentials as needed

3. Restart OpenClaw:
   - cd /home/openclaw
   - docker-compose restart

4. Test access:
   - SSH to VM
   - Run: docker exec -it openclaw openclaw
   - Send a test message

SUPPORT
-------
Questions? Email gary@openclaw.io
Documentation: https://github.com/openclaw/openclaw-enterprise

WORKSPACE CUSTOMIZATION
-----------------------
Your workspace files are in: /home/openclaw/.openclaw/workspace/
Edit these files to customize behavior:
- AGENTS.md - Define your agents
- SOUL.md - Set communication style
- TOOLS.md - Configure integrations

After editing, restart: docker-compose restart

MONITORING
----------
View logs: docker logs openclaw
Check status: docker ps
Disk usage: df -h

BILLING
-------
Phase 1a (Weeks 1-8): FREE beta
Phase 1b (Weeks 9-12): \$500/month
Standard pricing: \$1000/month after pilot

========================================
EOF

log_success "Access instructions generated: $ACCESS_INSTRUCTIONS"

# Step 9: Display summary
log_success "=========================================="
log_success "Deployment Complete!"
log_success "=========================================="
echo ""
log_info "Customer: $CUSTOMER_NAME"
log_info "VM IP: $VM_IP"
log_info "SSH: ssh -i ~/.ssh/openclaw-deploy-key openclaw@$VM_IP"
echo ""
log_info "Access instructions saved to: $ACCESS_INSTRUCTIONS"
echo ""
log_warning "TODO:"
log_warning "  1. Configure DNS A record: $SUBDOMAIN -> $VM_IP"
log_warning "  2. Email customer with access instructions"
log_warning "  3. Schedule onboarding call to configure credentials"
log_warning "  4. Help customer customize workspace during first session"
echo ""
log_info "Estimated time to full setup: 1-2 hours including onboarding call"
echo ""

# Optional: Email customer (requires mail command)
if command -v mail &> /dev/null; then
    read -p "Send access instructions to $CUSTOMER_EMAIL? (yes/no): " SEND_EMAIL
    if [ "$SEND_EMAIL" = "yes" ]; then
        cat "$ACCESS_INSTRUCTIONS" | mail -s "Your OpenClaw Instance is Ready" "$CUSTOMER_EMAIL"
        log_success "Email sent to $CUSTOMER_EMAIL"
    fi
else
    log_info "To email customer, manually send: $ACCESS_INSTRUCTIONS"
fi

log_success "Deployment script completed successfully"
