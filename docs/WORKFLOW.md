# Development Workflow Guide

## Quick Reference

| Task | Command |
|------|---------|
| SSH to VM | `openclaw` or `ssh gary@100.70.114.86` |
| Check Tailscale | `tailscale status` |
| Push changes | `git add -A && git commit -m "msg" && git push` |
| Pull on VM | `cd ~/.openclaw/workspace && git pull` |
| Access OpenClaw TUI | `docker exec -it openclaw openclaw` |
| View container logs | `docker logs -f openclaw` |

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
ssh gary@100.70.114.86

# Pull changes
cd ~/.openclaw/workspace
git pull
```

#### 4. Interact with OpenClaw
```bash
# While SSH'd into VM
docker exec -it openclaw openclaw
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
ssh gary@100.70.114.86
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
ssh-copy-id gary@100.70.114.86
```

---

## Docker Operations (On VM)

### View Running Containers
```bash
docker ps
```

### View Container Logs
```bash
docker logs openclaw
docker logs -f openclaw  # follow mode
```

### Restart OpenClaw
```bash
docker restart openclaw
```

### Access OpenClaw Shell
```bash
docker exec -it openclaw /bin/sh
```

### Access OpenClaw TUI
```bash
docker exec -it openclaw openclaw
```

---

## Tailscale Operations

### Check Connection Status
```bash
tailscale status
```

Expected output:
```
100.126.130.17  debian        gary-online@  linux  -
100.71.11.69    linux-laptop  gary-online@  linux  -
100.70.114.86   openclaw-vm   gary-online@  linux  -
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
4. Check SSH key: `ssh -v gary@100.70.114.86`

### Git Push Rejected
```bash
# Pull first, then push
git pull --rebase
git push
```

### Docker Container Not Running
```bash
# On VM
docker ps -a  # See all containers
docker start openclaw
```

### Changes Not Reflected in OpenClaw
1. Make sure you pushed: `git status`
2. Pull on VM: `cd ~/.openclaw/workspace && git pull`
3. Some changes may require container restart: `docker restart openclaw`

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
