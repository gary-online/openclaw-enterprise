# VM Rebuild Guide

> **Purpose:** Complete instructions to rebuild the personal development VM from scratch on the debian host (100.126.130.17).

This guide provides end-to-end instructions for recreating the [BRAND_NAME] development environment using KVM, Tailscale, Docker, and persistent volumes.

---

## Overview

We're building:
- **KVM Virtual Machine** on debian host (100.126.130.17)
- **Ubuntu 22.04 LTS** guest OS
- **Tailscale VPN** for remote access
- **Docker** container runtime
- **[BRAND_NAME] container** with persistent volumes
- **Workspace** cloned from GitHub

After setup, you'll access [BRAND_NAME] from laptop/desktop via Tailscale.

---

## Prerequisites

### Required Access
- ✅ Physical or SSH access to debian host (100.126.130.17)
- ✅ Tailscale account (gary-online@)
- ✅ GitHub access to gary-online/openclaw-enterprise
- ✅ Anthropic API key for Claude

### Required Knowledge
- Basic Linux command line
- Understanding of VMs and networking
- Git basics

### Time Required
- **First-time setup:** 2-3 hours
- **Rebuild (if following this guide):** 1-2 hours

---

## Step 1: Create KVM Virtual Machine

### 1.1 Verify KVM is Installed on debian Host

SSH to the debian host:
```bash
ssh gary@100.126.130.17
```

Check KVM/libvirt installation:
```bash
# Verify virtualization support
egrep -c '(vmx|svm)' /proc/cpuinfo
# Should return > 0

# Check KVM modules
lsmod | grep kvm

# Verify libvirt is running
sudo systemctl status libvirtd
```

If libvirt is not installed:
```bash
sudo apt update
sudo apt install qemu-kvm libvirt-daemon-system libvirt-clients bridge-utils virt-manager
sudo systemctl enable libvirtd
sudo systemctl start libvirtd

# Add user to libvirt group
sudo usermod -aG libvirt $USER
sudo usermod -aG kvm $USER

# Re-login for group changes to take effect
```

### 1.2 Download Ubuntu 22.04 ISO

```bash
# Create directory for ISOs
mkdir -p ~/vm-images
cd ~/vm-images

# Download Ubuntu Server 22.04 LTS
wget https://releases.ubuntu.com/22.04/ubuntu-22.04.3-live-server-amd64.iso

# Verify download (optional but recommended)
sha256sum ubuntu-22.04.3-live-server-amd64.iso
# Compare with: https://releases.ubuntu.com/22.04/SHA256SUMS
```

### 1.3 Create VM Disk Image

```bash
# Create 40GB disk for VM
sudo qemu-img create -f qcow2 /var/lib/libvirt/images/openclaw-vm.qcow2 40G
```

### 1.4 Launch VM Installer

Option A: Using virt-manager (GUI - if you have X11 forwarding):
```bash
virt-manager
# Then use GUI to create VM with the ISO
```

Option B: Using virt-install (CLI - recommended for headless):
```bash
sudo virt-install \
  --name openclaw-vm \
  --ram 4096 \
  --vcpus 2 \
  --disk path=/var/lib/libvirt/images/openclaw-vm.qcow2,format=qcow2 \
  --os-variant ubuntu22.04 \
  --network network=default \
  --graphics none \
  --console pty,target_type=serial \
  --cdrom ~/vm-images/ubuntu-22.04.3-live-server-amd64.iso \
  --extra-args 'console=ttyS0,115200n8 serial'
```

**Note:** The installer will start. If using CLI method, you'll interact via serial console.

### 1.5 Install Ubuntu in VM

During installation:
1. **Language:** English
2. **Keyboard:** Default (US)
3. **Network:** Use DHCP (default)
4. **Storage:** Use entire disk (default)
5. **Profile Setup:**
   - Name: `OpenClaw VM`
   - Server name: `openclaw-vm`
   - Username: `gary`
   - Password: [Choose secure password]
6. **SSH Setup:** ✅ Install OpenSSH server
7. **Featured Server Snaps:** None (skip)
8. **Install:** Confirm and wait (~10 minutes)
9. **Reboot:** After installation completes

After reboot, the VM will be running.

### 1.6 Get VM IP Address

From debian host:
```bash
# List running VMs
virsh list

# Get VM IP
virsh domifaddr openclaw-vm

# Or use:
sudo virsh net-dhcp-leases default
```

You should see an IP like `192.168.122.XXX`. Note this IP.

### 1.7 Test SSH to VM

```bash
# From debian host, SSH to VM using local IP
ssh gary@192.168.122.XXX

# If this works, you're in the VM!
# Exit back to debian host:
exit
```

---

## Step 2: Install Tailscale on VM

### 2.1 SSH into VM

```bash
# From debian host
ssh gary@192.168.122.XXX
```

### 2.2 Install Tailscale

```bash
# Install Tailscale
curl -fsSL https://tailscale.com/install.sh | sh

# Start Tailscale
sudo tailscale up
```

You'll see a URL. Open it in a browser and authenticate with the **gary-online@** Tailscale account.

### 2.3 Verify Tailscale Connection

```bash
# Check Tailscale status
tailscale status

# Get Tailscale IP
tailscale ip -4
```

Note the Tailscale IP (should be something like `100.70.XXX.XXX`).

### 2.4 Set VM Hostname in Tailscale (Optional)

In Tailscale admin console (https://login.tailscale.com/admin/machines):
- Find the new VM
- Rename to `openclaw-vm`
- This makes it easier to identify

### 2.5 Test Tailscale Access from Laptop

From your laptop (or desktop, anywhere on Tailscale):
```bash
# SSH via Tailscale IP
ssh gary@100.70.XXX.XXX

# If successful, you can now access VM from anywhere!
```

---

## Step 3: Install Docker on VM

Still SSH'd into the VM:

### 3.1 Install Docker

```bash
# Update system
sudo apt update
sudo apt upgrade -y

# Install Docker using official script
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
rm get-docker.sh

# Add user to docker group (avoid sudo for docker commands)
sudo usermod -aG docker gary

# Verify installation
docker --version

# Log out and back in for group changes:
exit
```

Re-SSH to VM:
```bash
ssh gary@100.70.XXX.XXX  # Use Tailscale IP
```

### 3.2 Test Docker

```bash
# Test Docker without sudo
docker run hello-world

# Should see "Hello from Docker!" message
```

### 3.3 Install Docker Compose

```bash
sudo apt install docker-compose -y

# Verify
docker-compose --version
```

---

## Step 4: Create Directory Structure

### 4.1 Create [BRAND_NAME] Directories

```bash
# Create base directory
mkdir -p ~/.openclaw

# Create subdirectories
mkdir -p ~/.openclaw/workspace
mkdir -p ~/.openclaw/credentials
mkdir -p ~/.openclaw/logs

# Verify structure
tree ~/.openclaw
# Or:
ls -la ~/.openclaw/
```

You should see:
```
/home/gary/.openclaw/
├── credentials/
├── logs/
└── workspace/
```

---

## Step 5: Clone Workspace from GitHub

### 5.1 Install Git

```bash
sudo apt install git -y
```

### 5.2 Configure Git

```bash
git config --global user.name "Gary"
git config --global user.email "gary@openclaw.ai"
```

### 5.3 Set Up GitHub Authentication

Option A: GitHub CLI (recommended):
```bash
# Install GitHub CLI
sudo apt install gh -y

# Authenticate
gh auth login
# Choose:
# - GitHub.com
# - HTTPS
# - Yes (authenticate Git)
# - Login with web browser
```

Option B: Personal Access Token:
```bash
# Create token at: https://github.com/settings/tokens
# Clone with token in URL (not recommended for security)
```

### 5.4 Clone Workspace Repository

```bash
cd ~/.openclaw/workspace

# Clone the workspace
gh repo clone gary-online/openclaw-enterprise .

# Verify
ls -la
# Should see: README.md, Business_Plan.md, docs/, etc.
```

---

## Step 6: Configure Credentials

### 6.1 Create .env File

```bash
cd ~/.openclaw/credentials

# Create .env file
nano .env
```

Add the following (replace with real keys):
```bash
# Required: Claude API key
ANTHROPIC_API_KEY=sk-ant-xxxxx

# Optional: Brave Search API (for web search)
BRAVE_API_KEY=xxxxx

# Optional: Email integration (for email agents)
EMAIL_IMAP_SERVER=imap.gmail.com
EMAIL_IMAP_PORT=993
EMAIL_SMTP_SERVER=smtp.gmail.com
EMAIL_SMTP_PORT=587
EMAIL_ADDRESS=your-email@example.com
EMAIL_PASSWORD=your-app-password

# Optional: Slack integration
SLACK_BOT_TOKEN=xoxb-xxxxx
SLACK_SIGNING_SECRET=xxxxx
```

Save and exit (Ctrl+O, Enter, Ctrl+X in nano).

### 6.2 Secure .env File

```bash
# Set restrictive permissions
chmod 600 ~/.openclaw/credentials/.env

# Verify only you can read
ls -la ~/.openclaw/credentials/.env
# Should show: -rw------- (600)
```

### 6.3 Verify Credentials

```bash
# Check file contents (be careful not to share!)
cat ~/.openclaw/credentials/.env

# Ensure ANTHROPIC_API_KEY is set
grep ANTHROPIC_API_KEY ~/.openclaw/credentials/.env
```

---

## Step 7: Deploy [BRAND_NAME] Container

### 7.1 Create docker-compose.yml

```bash
cd ~
nano docker-compose.yml
```

Add the following:
```yaml
version: '3.8'

services:
  openclaw:
    image: ghcr.io/openclaw/openclaw:latest
    container_name: openclaw
    restart: unless-stopped
    volumes:
      - /home/gary/.openclaw/workspace:/workspace:rw
      - /home/gary/.openclaw/credentials:/credentials:ro
      - /home/gary/.openclaw/logs:/logs:rw
    environment:
      - OPENCLAW_WORKSPACE=/workspace
      - OPENCLAW_CREDENTIALS=/credentials
    ports:
      - "127.0.0.1:8080:18789"
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
```

Save and exit.

**Key points:**
- Mounts workspace/ as read-write
- Mounts credentials/ as read-only
- Binds port 8080 (host) to 18789 (container)
- Restricts port to localhost (127.0.0.1) for security
- Limits log file size to prevent disk fill

### 7.2 Pull [BRAND_NAME] Image

```bash
cd ~
docker-compose pull
```

This downloads the latest [BRAND_NAME] image (~1-2 GB).

### 7.3 Start Container

```bash
docker-compose up -d
```

The `-d` flag runs in detached mode (background).

### 7.4 Verify Container is Running

```bash
# Check running containers
docker ps

# Should see:
# CONTAINER ID   IMAGE                            STATUS        PORTS
# xxxxx          ghcr.io/openclaw/openclaw:latest Up X minutes  127.0.0.1:8080->18789/tcp

# Check logs
docker logs openclaw

# Follow logs in real-time (Ctrl+C to exit)
docker logs -f openclaw
```

Look for startup messages indicating successful initialization.

---

## Step 8: Test [BRAND_NAME] Access

### 8.1 Access via Docker Exec

```bash
# Interactive CLI access
docker exec -it openclaw openclaw
```

You should see the [BRAND_NAME] TUI (text user interface).

Try sending a test message:
```
> Hello, what can you do?
```

[BRAND_NAME] should respond based on workspace configuration.

Type `exit` or Ctrl+D to exit the TUI.

### 8.2 Verify Workspace is Loaded

In the [BRAND_NAME] TUI:
```
> What files are in my workspace?
```

It should list files from the cloned GitHub repository.

### 8.3 Test Agent Definitions

```
> Tell me about the agents defined in AGENTS.md
```

It should read and summarize the agent definitions from workspace.

---

## Step 9: Set Up SSH Keys for Easy Access

### 9.1 From Laptop/Desktop

On your laptop (or desktop):

```bash
# Generate SSH key if you don't have one
ssh-keygen -t ed25519 -N ""
# Press Enter to accept defaults

# Copy key to VM (using Tailscale IP)
ssh-copy-id gary@100.70.XXX.XXX

# Enter VM password when prompted
```

### 9.2 Test Passwordless SSH

```bash
# Should connect without password
ssh gary@100.70.XXX.XXX

# Success! Now you won't need password every time
```

### 9.3 Create Alias for Convenience

On laptop/desktop, add to `~/.bashrc` or `~/.zshrc`:

```bash
echo 'alias openclaw="ssh gary@100.70.XXX.XXX"' >> ~/.bashrc
echo 'alias openclaw-tui="ssh -t gary@100.70.XXX.XXX docker exec -it openclaw openclaw"' >> ~/.bashrc
source ~/.bashrc
```

Now you can:
- Type `openclaw` to SSH to VM
- Type `openclaw-tui` to launch [BRAND_NAME] directly

---

## Step 10: End-to-End Verification

Run through this checklist to ensure everything works:

### 10.1 Verification Checklist

| Step | Command | Expected Result | Status |
|------|---------|-----------------|--------|
| **1. VM Running** | `virsh list` (on debian host) | openclaw-vm is running | ☐ |
| **2. Tailscale Active** | `tailscale status` (on VM) | Shows other devices | ☐ |
| **3. SSH from Laptop** | `ssh gary@100.70.XXX.XXX` | Connects without password | ☐ |
| **4. Docker Running** | `docker ps` (on VM) | openclaw container running | ☐ |
| **5. Workspace Cloned** | `ls ~/.openclaw/workspace` (on VM) | Shows git repo files | ☐ |
| **6. Credentials Set** | `cat ~/.openclaw/credentials/.env` | Shows API keys | ☐ |
| **7. Logs Directory** | `ls ~/.openclaw/logs` (on VM) | Directory exists | ☐ |
| **8. Container Logs** | `docker logs openclaw` | No error messages | ☐ |
| **9. TUI Access** | `docker exec -it openclaw openclaw` | [BRAND_NAME] interface loads | ☐ |
| **10. Test Query** | Send "Hello" in TUI | Gets response | ☐ |

### 10.2 Full Workflow Test

From your laptop:
```bash
# 1. Make a change to workspace locally
cd ~/Projects/openclaw-enterprise
echo "# Test" >> TEST.md
git add TEST.md
git commit -m "Test commit from laptop"
git push

# 2. SSH to VM and pull changes
ssh gary@100.70.XXX.XXX
cd ~/.openclaw/workspace
git pull

# 3. Verify file appears
ls TEST.md
# Should exist!

# 4. Restart container to pick up changes
docker-compose restart

# 5. Test in [BRAND_NAME]
docker exec -it openclaw openclaw
# In TUI: "Do you see a file named TEST.md?"
# Should say yes

# 6. Clean up test file
rm TEST.md
git add TEST.md
git commit -m "Remove test file"
git push
exit  # Exit VM
```

If all steps work, your setup is complete!

---

## Step 11: Configure Auto-Start (Optional)

### 11.1 Auto-Start VM on Boot

On debian host:
```bash
# Enable VM auto-start
sudo virsh autostart openclaw-vm

# Verify
sudo virsh dominfo openclaw-vm | grep Autostart
# Should show: Autostart: enable
```

Now the VM will start automatically when the debian host boots.

### 11.2 Auto-Start Container on Boot

The docker-compose.yml already has `restart: unless-stopped`, so the container will auto-start when VM boots.

Verify:
```bash
# Reboot VM
sudo reboot

# Wait 2 minutes, then SSH back
ssh gary@100.70.XXX.XXX

# Check container is running
docker ps
# Should show openclaw container
```

---

## Troubleshooting Common Issues

### Issue 1: Can't SSH to VM via Tailscale

**Symptoms:** `ssh gary@100.70.XXX.XXX` times out

**Solutions:**
1. Verify Tailscale is running on VM:
   ```bash
   # From debian host, SSH via local IP
   ssh gary@192.168.122.XXX
   sudo tailscale status
   ```

2. Check if VM has Tailscale IP:
   ```bash
   tailscale ip -4
   ```

3. Restart Tailscale:
   ```bash
   sudo tailscale down
   sudo tailscale up
   ```

4. Check firewall on VM:
   ```bash
   sudo ufw status
   # If active, allow SSH:
   sudo ufw allow ssh
   ```

### Issue 2: Container Exits Immediately

**Symptoms:** `docker ps` shows no openclaw container, `docker ps -a` shows Exited status

**Solutions:**
1. Check logs for errors:
   ```bash
   docker logs openclaw
   ```

2. Common issues:
   - **Missing API key:** Check `.env` has `ANTHROPIC_API_KEY`
   - **Volume mount issues:** Verify paths exist:
     ```bash
     ls ~/.openclaw/workspace
     ls ~/.openclaw/credentials
     ls ~/.openclaw/logs
     ```
   - **Permission issues:** Fix ownership:
     ```bash
     sudo chown -R gary:gary ~/.openclaw
     ```

3. Try running container interactively:
   ```bash
   docker run -it --rm \
     -v ~/.openclaw/workspace:/workspace \
     -v ~/.openclaw/credentials:/credentials \
     ghcr.io/openclaw/openclaw:latest /bin/sh
   ```

### Issue 3: Workspace Not Syncing

**Symptoms:** Changes pushed to GitHub don't appear in container

**Solutions:**
1. Pull changes on VM:
   ```bash
   cd ~/.openclaw/workspace
   git pull
   ```

2. Restart container to pick up changes:
   ```bash
   docker-compose restart
   ```

3. For real-time sync (advanced), set up git hooks or file watchers

### Issue 4: VM IP Changed After Reboot

**Symptoms:** Can't connect via `192.168.122.XXX` after VM restart

**Solutions:**
1. Get new IP:
   ```bash
   virsh domifaddr openclaw-vm
   ```

2. Set static IP (on VM):
   ```bash
   # Edit netplan config
   sudo nano /etc/netplan/00-installer-config.yaml
   ```

   Change from DHCP to static:
   ```yaml
   network:
     ethernets:
       enp1s0:  # Interface name may vary
         addresses:
           - 192.168.122.110/24
         gateway4: 192.168.122.1
         nameservers:
           addresses: [8.8.8.8, 8.8.4.4]
     version: 2
   ```

   Apply:
   ```bash
   sudo netplan apply
   ```

3. Use Tailscale IP instead (doesn't change)

### Issue 5: Port 8080 Already in Use

**Symptoms:** `docker-compose up` fails with "port already allocated"

**Solutions:**
1. Check what's using port 8080:
   ```bash
   sudo lsof -i :8080
   ```

2. Change port in docker-compose.yml:
   ```yaml
   ports:
     - "127.0.0.1:9090:18789"  # Use 9090 instead
   ```

3. Restart:
   ```bash
   docker-compose down
   docker-compose up -d
   ```

### Issue 6: Out of Disk Space

**Symptoms:** Container crashes, logs show "no space left on device"

**Solutions:**
1. Check disk usage:
   ```bash
   df -h
   ```

2. Clean up Docker:
   ```bash
   docker system prune -a
   # Warning: Removes unused images, containers, networks
   ```

3. Clean logs:
   ```bash
   rm ~/.openclaw/logs/*.log
   ```

4. Increase VM disk size (on debian host):
   ```bash
   sudo qemu-img resize /var/lib/libvirt/images/openclaw-vm.qcow2 +20G
   # Then expand filesystem inside VM
   ```

### Issue 7: Git Authentication Failed

**Symptoms:** Can't `git pull` or `git push` from VM

**Solutions:**
1. Re-authenticate GitHub CLI:
   ```bash
   gh auth login
   ```

2. Or use SSH keys:
   ```bash
   ssh-keygen -t ed25519 -C "gary@openclaw.ai"
   cat ~/.ssh/id_ed25519.pub
   # Add to GitHub: https://github.com/settings/keys

   # Update remote to use SSH
   cd ~/.openclaw/workspace
   git remote set-url origin git@github.com:gary-online/openclaw-enterprise.git
   ```

### Issue 8: [BRAND_NAME] TUI Freezes

**Symptoms:** `docker exec -it openclaw openclaw` hangs or doesn't respond

**Solutions:**
1. Exit TUI: Press Ctrl+C or Ctrl+D

2. Check container is running:
   ```bash
   docker ps
   ```

3. Restart container:
   ```bash
   docker-compose restart
   ```

4. Check for errors:
   ```bash
   docker logs openclaw | tail -50
   ```

---

## Maintenance Tasks

### Daily
- None required (auto-starts on boot)

### Weekly
- Pull workspace updates:
  ```bash
  cd ~/.openclaw/workspace && git pull
  ```

### Monthly
- Update [BRAND_NAME] container:
  ```bash
  docker-compose pull
  docker-compose down
  docker-compose up -d
  ```

- Update VM:
  ```bash
  sudo apt update && sudo apt upgrade -y
  ```

- Backup credentials:
  ```bash
  cp ~/.openclaw/credentials/.env ~/backup/.env.backup
  ```

### As Needed
- Clean logs:
  ```bash
  rm ~/.openclaw/logs/*.log
  ```

- Restart container (after workspace changes):
  ```bash
  docker-compose restart
  ```

---

## Backup and Recovery

### Backup VM

From debian host:
```bash
# Stop VM
virsh shutdown openclaw-vm

# Wait for shutdown
virsh list --all

# Backup disk image
sudo cp /var/lib/libvirt/images/openclaw-vm.qcow2 \
       /var/lib/libvirt/images/openclaw-vm.qcow2.backup

# Restart VM
virsh start openclaw-vm
```

### Backup Workspace

Automatically backed up via Git (push regularly).

### Backup Credentials

```bash
# On VM
scp ~/.openclaw/credentials/.env gary@100.126.130.17:~/backup/.env.backup

# Store securely (never commit to git!)
```

### Restore from Backup

1. Restore VM disk:
   ```bash
   sudo cp /var/lib/libvirt/images/openclaw-vm.qcow2.backup \
          /var/lib/libvirt/images/openclaw-vm.qcow2
   ```

2. Restore workspace:
   ```bash
   cd ~/.openclaw/workspace
   git reset --hard origin/main
   ```

3. Restore credentials:
   ```bash
   scp gary@100.126.130.17:~/backup/.env.backup \
       ~/.openclaw/credentials/.env
   ```

---

## Next Steps After Setup

1. **Read docs/WORKFLOW.md**: Learn daily development workflow
2. **Read docs/ARCHITECTURE.md**: Understand system architecture
3. **Explore workspace files**: Review AGENTS.md, SOUL.md, etc.
4. **Test an agent**: Try email triage or Slack bot
5. **Customize**: Edit workspace files to match your needs

---

## Quick Reference Card

Save this for later:

```bash
# SSH to VM
ssh gary@100.70.XXX.XXX  # (Replace with your Tailscale IP)
# Or use alias:
openclaw

# Access [BRAND_NAME] TUI
openclaw-tui
# Or:
docker exec -it openclaw openclaw

# View logs
docker logs -f openclaw

# Restart container
docker-compose restart

# Update workspace
cd ~/.openclaw/workspace && git pull

# Update container
docker-compose pull && docker-compose down && docker-compose up -d

# Check container status
docker ps

# Check VM from debian host
virsh list
```

---

## Summary

You've successfully:
- ✅ Created KVM VM on debian host
- ✅ Installed Tailscale for remote access
- ✅ Installed Docker and Docker Compose
- ✅ Created persistent volume structure
- ✅ Cloned workspace from GitHub
- ✅ Configured credentials (.env)
- ✅ Deployed [BRAND_NAME] container
- ✅ Verified end-to-end functionality

Your personal development environment is ready for Phase 1 design partner deployments!
