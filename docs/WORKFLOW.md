# Development Workflow Guide

## Rebuilding Infrastructure

> **Current Status:** The personal VM was destroyed and needs to be rebuilt from scratch.

### What Happened
The original personal development VM (`openclaw-vm` at `<TAILSCALE-IP-VM>`) has been destroyed. This VM previously hosted:
- [BRAND_NAME] installed as npm package (`npm i -g openclaw`)
- Workspace cloned from GitHub
- Development environment with Tailscale networking

### Next Steps
To rebuild the infrastructure:
1. Follow the **docs/SETUP.md** guide for complete VM rebuild instructions
2. The guide covers KVM VM creation, OpenClaw installation, [BRAND_NAME] deployment, and workspace setup
3. After rebuild, all git workflows and operations documented below remain relevant

### Why This Doesn't Impact Design Partners
Design partner deployments (Phase 1) use separate cloud VMs, each isolated per customer. The personal development VM destruction does not affect customer deployments.

---

## Quick Reference

| Task | Command |
|------|---------|
| SSH to VM | `openclaw` or `ssh gary@<TAILSCALE-IP-VM>` |
| Check Tailscale | `tailscale status` |
| Push changes | `git add -A && git commit -m "msg" && git push` |
| Pull on VM | `cd ~/.openclaw/workspace && git pull` |
| Access OpenClaw TUI | `openclaw` |
| View service logs | `journalctl -u openclaw -f` |

---

## Daily Workflow

### From Your Laptop (Coffee Shop, Travel, etc.)

#### 1. Make Changes Locally
```bash
cd ~/Projects/openclaw-enterprise

# Edit files
nano Business_Plan.md
nano docs/ARCHITECTURE.md

# Check what changed
git status
git diff
```

#### 2. Commit and Push
```bash
git add -A
git commit -m "Descriptive commit message"
git push
```

#### 3. Sync to VM
```bash
# SSH to VM (using alias or IP)
openclaw
# OR
ssh gary@<TAILSCALE-IP-VM>

# Pull changes
cd ~/.openclaw/workspace
git pull
```

#### 4. Interact with OpenClaw
```bash
# While SSH'd into VM
openclaw
```

---

### From Your Desktop

Same workflow as laptop. The desktop also hosts the VM, so you have additional options:

#### Direct VM Access (Local Network)
```bash
ssh gary@192.168.122.110
```

#### Tailscale Access (Works Even Away from Home)
```bash
ssh gary@<TAILSCALE-IP-VM>
```

---

## Git Operations

### Pulling Changes (On Any Machine)
```bash
cd ~/Projects/openclaw-enterprise  # or ~/.openclaw/workspace on VM
git pull
```

### Creating a New Branch
```bash
git checkout -b feature/new-feature
# make changes
git add -A
git commit -m "Add new feature"
git push -u origin feature/new-feature
```

### Merging Changes
```bash
git checkout main
git pull
git merge feature/new-feature
git push
```

### Resolving Conflicts
```bash
git pull
# If conflicts exist:
# 1. Edit conflicted files
# 2. Remove conflict markers (<<<<, ====, >>>>)
git add -A
git commit -m "Resolve merge conflicts"
git push
```

---

## VM Operations

### Starting the VM (if stopped)
```bash
# On desktop
virsh start openclaw-vm
```

### Stopping the VM
```bash
# On desktop
virsh shutdown openclaw-vm
```

### Checking VM Status
```bash
virsh list --all
```

### SSH Key Setup (New Machine)
```bash
# Generate key
ssh-keygen -t ed25519 -N ""

# Copy to VM
ssh-copy-id gary@<TAILSCALE-IP-VM>
```

---

## OpenClaw Service Operations (On VM)

### View Running Containers
```bash
openclaw gateway status
```

### View Service Logs
```bash
journalctl -u openclaw
journalctl -u openclaw -f  # follow mode
```

### Restart OpenClaw
```bash
openclaw gateway restart
```

### Access OpenClaw Shell
```bash
# OpenClaw runs directly on the VM - use your normal shell
```

### Access OpenClaw TUI
```bash
openclaw
```

---

## Tailscale Operations

### Check Connection Status
```bash
tailscale status
```

Expected output:
```
<TAILSCALE-IP-DEBIAN>  debian        <tailscale-account>@  linux  -
<TAILSCALE-IP-LAPTOP>    linux-laptop  <tailscale-account>@  linux  -
<TAILSCALE-IP-VM>   openclaw-vm   <tailscale-account>@  linux  -
```

### Reconnect Tailscale
```bash
sudo tailscale up
```

### Get Your Tailscale IP
```bash
tailscale ip -4
```

---

## Troubleshooting

### Can't SSH to VM
1. Check Tailscale is running: `tailscale status`
2. Check VM is running: `virsh list` (from desktop)
3. Try local IP: `ssh gary@192.168.122.110`
4. Check SSH key: `ssh -v gary@<TAILSCALE-IP-VM>`

### Git Push Rejected
```bash
# Pull first, then push
git pull --rebase
git push
```

### OpenClaw Service Not Running
```bash
# On VM
openclaw gateway status  # Check service status
openclaw gateway start
```

### Changes Not Reflected in OpenClaw
1. Make sure you pushed: `git status`
2. Pull on VM: `cd ~/.openclaw/workspace && git pull`
3. Some changes may require service restart: `openclaw gateway restart`

---

## Best Practices

### Commit Messages
Use descriptive commit messages:
- `Add email agent skill for inbox automation`
- `Update pricing in business plan`
- `Fix typo in AGENTS.md`

### Before Leaving a Machine
Always push your changes:
```bash
git add -A && git commit -m "WIP: description" && git push
```

### Sensitive Files
Never commit:
- `.env` files
- API keys
- Tokens or passwords
- Private credentials

These are in `.gitignore` but always double-check with `git status` before committing.

### Syncing Before Work
Always pull before making changes:
```bash
git pull
```

This prevents merge conflicts.

---

## Design Partner Deployment

### Overview
Phase 1 involves deploying dedicated cloud VMs for design partner customers. Each customer gets their own isolated [BRAND_NAME] instance.

### Deployment Process

#### 1. Using the Deployment Script
```bash
# Deploy to Digital Ocean (default)
./deploy-design-partner.sh acmecorp john@acme.com

# Deploy to AWS
./deploy-design-partner.sh acmecorp john@acme.com aws
```

The script automates:
- Cloud VM provisioning (Digital Ocean or AWS)
- OpenClaw installation (`npm i -g openclaw`)
- [BRAND_NAME] service deployment
- Workspace template initialization
- Credential configuration setup
- Access instruction generation

#### 2. Post-Deployment Steps
After the script completes:

1. **Configure DNS** (manual step):
   ```bash
   # Add A record in your DNS provider:
   # acmecorp.openclaw.io -> VM_IP_ADDRESS
   ```

2. **Customer Onboarding Call**:
   - Walk through workspace customization
   - Help configure credentials (.env file)
   - Test first agent execution
   - Answer questions about AGENTS.md, SOUL.md, etc.

3. **Verify Deployment**:
   ```bash
   # SSH to customer VM
   ssh -i ~/.ssh/openclaw-deploy-key openclaw@<VM_IP>

   # Check service status
   openclaw gateway status

   # View logs
   journalctl -u openclaw
   ```

#### 3. Workspace Customization Workflow

During onboarding, guide customer through:

1. **Review Default Workspace**:
   ```bash
   cd /home/openclaw/.openclaw/workspace
   ls -la
   # AGENTS.md, SOUL.md, IDENTITY.md, TOOLS.md, USER.md
   ```

2. **Customize for Their Use Case**:
   ```bash
   # Edit agent definitions
   nano AGENTS.md

   # Adjust communication style
   nano SOUL.md

   # Configure available tools
   nano TOOLS.md
   ```

3. **Set Up Credentials**:
   ```bash
   # Copy template
   cp /home/openclaw/.openclaw/credentials/.env.template \
      /home/openclaw/.openclaw/credentials/.env

   # Add API keys
   nano /home/openclaw/.openclaw/credentials/.env
   ```

4. **Apply Changes**:
   ```bash
   # Restart service to pick up changes
   cd /home/openclaw
   openclaw gateway restart
   ```

#### 4. Tracking Design Partners

After deployment, update tracking file:
```bash
# Edit design-partners/PARTNERS.md
nano design-partners/PARTNERS.md
```

Add entry:
```markdown
| AcmeCorp | John Doe | john@acme.com | 2026-02-07 | Active | Email triage |
```

### Deployment Script Customization

The deployment script (`deploy-design-partner.sh`) can be customized:

#### Change VM Size
```bash
# Edit script to use larger VM
VM_SIZE_DO="s-4vcpu-8gb"   # Digital Ocean
VM_SIZE_AWS="t3.large"     # AWS
```

#### Change Region
```bash
# Deploy to different region
REGION_DO="sfo3"           # San Francisco
REGION_AWS="us-west-2"     # Oregon
```

#### Customize Workspace Template
```bash
# The script creates basic workspace files
# To use custom templates, modify the WORKSPACE_SCRIPT section
# Or clone from a template repository instead
```

### Troubleshooting Deployments

#### Deployment Script Fails
```bash
# Check cloud provider CLI authentication
doctl auth list                    # Digital Ocean
aws sts get-caller-identity        # AWS

# Check SSH key
ls ~/.ssh/openclaw-deploy-key*

# View deployment logs
cat design-partners/<customer>/vm-info.txt
```

#### Service Won't Start
```bash
# SSH to customer VM
ssh -i ~/.ssh/openclaw-deploy-key openclaw@<VM_IP>

# Check OpenClaw logs
journalctl -u openclaw

# Common issues:
# 1. Missing credentials - check .env file
# 2. Volume mount issues - check permissions
# 3. Image pull failed - check internet connectivity
```

#### Customer Can't Access
```bash
# Verify DNS propagation
dig acmecorp.openclaw.io

# Check firewall rules
# (Managed by cloud provider - usually auto-configured)

# Test direct IP access first
ssh openclaw@<VM_IP>
```

### Design Partner Best Practices

1. **Start Simple**: Deploy basic email agent first, add complexity later
2. **Weekly Check-ins**: Schedule calls during first month to refine
3. **Document Learnings**: Update workspace-template/ based on feedback
4. **Monitor Usage**: Track what agents customers actually use
5. **Iterate Fast**: Quick fixes preferred over perfect initial setup
