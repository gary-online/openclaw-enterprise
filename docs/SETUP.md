# New Machine Setup Guide

This guide explains how to set up a new development machine to work with the OpenClaw Enterprise project.

## Prerequisites

- Debian/Ubuntu Linux (or similar)
- Internet connection
- Access to the Tailscale account (gary-online@)
- Access to the GitHub account (gary-online)

---

## Step 1: Install Required Software

### Git
```bash
sudo apt update
sudo apt install git
```

### GitHub CLI
```bash
sudo apt install gh
```

### SSH (usually pre-installed)
```bash
sudo apt install openssh-client
```

---

## Step 2: Configure Git

```bash
git config --global user.name "Gary"
git config --global user.email "gary@openclaw.ai"
```

---

## Step 3: Authenticate with GitHub

```bash
gh auth login
```

Choose:
1. GitHub.com
2. HTTPS
3. Yes (authenticate Git with GitHub credentials)
4. Login with a web browser

---

## Step 4: Install Tailscale

```bash
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up
```

Open the URL provided and log in with the **same Tailscale account** used on other machines.

### Verify Connection
```bash
tailscale status
```

You should see all devices:
```
100.126.130.17  debian        gary-online@  linux  -
100.71.11.69    linux-laptop  gary-online@  linux  -
100.70.114.86   openclaw-vm   gary-online@  linux  -
```

---

## Step 5: Clone the Repository

```bash
mkdir -p ~/Projects
cd ~/Projects
gh repo clone gary-online/openclaw-enterprise
cd openclaw-enterprise
```

---

## Step 6: Set Up SSH Key for VM Access

### Generate SSH Key
```bash
ssh-keygen -t ed25519 -N ""
```

Press Enter to accept defaults.

### Copy Key to VM
```bash
ssh-copy-id gary@100.70.114.86
```

Enter the VM password when prompted.

### Test Connection
```bash
ssh gary@100.70.114.86 "hostname && echo 'Success!'"
```

---

## Step 7: Set Up Aliases (Optional but Recommended)

```bash
echo 'alias openclaw="ssh gary@100.70.114.86"' >> ~/.bashrc
echo 'alias openclaw-tui="ssh -t gary@100.70.114.86 docker exec -it openclaw openclaw"' >> ~/.bashrc
source ~/.bashrc
```

Now you can:
- Type `openclaw` to SSH to the VM
- Type `openclaw-tui` to access the OpenClaw interface

---

## Step 8: Verify Everything Works

### Check Git Repo
```bash
cd ~/Projects/openclaw-enterprise
git status
git pull
```

### Check Tailscale
```bash
tailscale status
```

### Check VM Access
```bash
openclaw
# OR
ssh gary@100.70.114.86
```

### Check OpenClaw Container (from VM)
```bash
docker ps
```

---

## Troubleshooting

### "Permission denied" when cloning
Re-authenticate with GitHub:
```bash
gh auth login
```

### Can't connect to VM via Tailscale
1. Make sure Tailscale is running: `sudo tailscale up`
2. Check status: `tailscale status`
3. Make sure VM is online (check from another machine)

### SSH asks for password every time
Your SSH key wasn't copied correctly:
```bash
ssh-copy-id gary@100.70.114.86
```

---

## Machine Checklist

| Component | Command to Verify |
|-----------|-------------------|
| Git installed | `git --version` |
| GitHub authenticated | `gh auth status` |
| Tailscale connected | `tailscale status` |
| Repo cloned | `ls ~/Projects/openclaw-enterprise` |
| SSH to VM works | `ssh gary@100.70.114.86 hostname` |
| Aliases configured | `type openclaw` |

---

## Quick Start After Setup

```bash
# Go to project
cd ~/Projects/openclaw-enterprise

# Pull latest
git pull

# Make changes
nano Business_Plan.md

# Commit and push
git add -A && git commit -m "Update from new machine" && git push

# Sync to VM
openclaw
cd ~/.openclaw/workspace && git pull
```
