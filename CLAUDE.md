# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Context

**Atomik Bot** is an AI automation SaaS platform built on OpenClaw (open source). The unique value proposition is the **Workspace Framework** — version-controlled markdown files that define AI behavior transparently. Unlike competitors, customers can `git diff` their AI configuration.

**Current phase:** Phase 0 complete (personal dev VM operational), recruiting design partners for Phase 1.

**Architecture:** Three-phase evolution:
- Phase 0 (complete): Personal assistant + integration scaffolding
- Phase 1 (next): Single customer deployment (Shukla Medical) with adapter layer
- Phase 2 (future): Multi-tenant platform with per-customer isolation

This is primarily a **bash scripting and documentation project**, not traditional application code. The product is deployed via scripts and configured through markdown files.

## Repository Structure

```
openclaw-enterprise/
├── scripts/              # Core deployment and management scripts
│   ├── deploy-design-partner.sh    # Cloud VM provisioning for customers
│   ├── customize-workspace.sh      # Interactive workspace customization
│   ├── rebuild-phase0.sh           # Full Phase 0 VM bootstrap
│   ├── harden-vm.sh                # Security hardening script
│   └── setup-openclaw-service.sh   # systemd service configuration
├── docs/                 # Architecture and planning documents
│   ├── ARCHITECTURE.md   # Three-phase architecture evolution
│   ├── SETUP.md          # VM rebuild instructions
│   ├── ROADMAP.md        # Week-by-week implementation plan
│   └── MCP_SERVERS.md    # MCP server research and integration
├── product/              # Product layer (commercial wrapper)
│   └── atomik-cli/       # CLI tool for workspace management
├── skills/               # OpenClaw skills (custom capabilities)
├── .claude/              # Claude Code configuration and agents
└── README.md             # Project overview and status
```

## Common Commands

### VM Management (on Phase 0 VM via SSH)

```bash
# Access Phase 0 VM (Tailscale IP changes on rebuild)
ssh gary@100.73.250.103

# OpenClaw service management
systemctl --user status openclaw-gateway    # Check status
systemctl --user restart openclaw-gateway   # Restart service
systemctl --user logs openclaw-gateway      # View logs
journalctl --user -u openclaw-gateway -f    # Follow logs

# OpenClaw health checks
openclaw doctor                             # Run diagnostics
openclaw doctor --fix                       # Auto-fix issues
openclaw health                             # Gateway status
openclaw plugins list                       # List installed plugins
```

### VM Lifecycle (Phase 0 Only)

**⚠️ Note:** This section applies to Phase 0 (KVM on debian host). Phase 1+ will use cloud VMs that are always running.

```bash
# Check if VM is running
sudo virsh list --all

# Start the VM (if stopped)
sudo virsh start openclaw-vm

# Stop the VM gracefully
sudo virsh shutdown openclaw-vm

# Force stop the VM
sudo virsh destroy openclaw-vm

# Auto-start VM on host boot
sudo virsh autostart openclaw-vm

# Disable auto-start
sudo virsh autostart openclaw-vm --disable

# View VM console (useful for debugging)
virt-viewer openclaw-vm
```

**Important:** The VM must be running before you can access the dashboard or SSH into it!

### Dashboard Access

**Prerequisites:** Ensure the VM is running (see VM Lifecycle above).

```bash
# Option 1: Direct SSH tunnel (recommended for web UI access)
# Using alias (if in interactive bash shell):
openclaw-tunnel
# Or raw command (works everywhere):
ssh -N -L 18789:127.0.0.1:18789 gary@100.73.250.103
# Then visit: http://localhost:18789/overview

# Option 2: SSH into VM (for CLI management)
# Using alias (if in interactive bash shell):
run-openclaw-vm
# Or raw command (works everywhere):
ssh gary@100.73.250.103
```

### Development Workflow

```bash
# Full Phase 0 VM rebuild (from debian host)
./scripts/create-openclaw-vm.sh             # Create KVM VM
./scripts/rebuild-phase0.sh                 # Bootstrap everything

# Security hardening (run on VM)
./scripts/harden-vm.sh

# Design partner deployment (from local machine)
./scripts/deploy-design-partner.sh acmecorp john@acme.com digitalocean

# Workspace customization
./scripts/customize-workspace.sh acmecorp
```

### Integration Testing

```bash
# Test OpenClaw agent via CLI
openclaw agent --agent main --channel slack \
  --message "test message" --deliver --reply-channel slack --json

# MCP server testing
npx google-workspace-mcp@2.1.1 serve        # Google Workspace MCP
npx @hubspot/mcp-server@0.4.0               # HubSpot CRM MCP
```

## Key Architecture Concepts

### 1. Workspace Framework (Core Differentiator)

Workspaces are version-controlled markdown files defining AI behavior:
- `AGENTS.md` — Custom agent definitions
- `SOUL.md` — AI personality and communication style
- `IDENTITY.md` — Role, boundaries, and permissions
- `TOOLS.md` — Available integrations (email, Slack, APIs)
- `USER.md` — Context about the customer

**Important:** These files ARE the product. They're not just documentation.

### 2. Bare-Metal Deployment Pattern

**Critical:** This project does NOT use Docker/containers. OpenClaw runs as:
- Node.js 22+ installed via `nvm` or `apt`
- systemd user service (`openclaw-gateway.service`)
- Direct `npm install` in user home directory (`~/.openclaw`)

Reasoning: Simpler security model, easier debugging, customer can understand it.

### 3. MCP Adapter Pattern

External integrations use MCP (Model Context Protocol) servers:
- Each server installed via `openclaw plugins install openclaw-mcp-adapter`
- Configured in `openclaw.json` under `plugins.entries.mcp-adapter.config.servers`
- Credentials in `~/.openclaw/.env` (environment variable interpolation)
- systemd service needs `EnvironmentFile` for env vars to work

**Current integrations:**
- Google Workspace (89 tools): Docs, Sheets, Drive, Gmail, Calendar
- HubSpot CRM (21 tools): Contacts, companies, deals, tickets

### 4. Security Hardening (Non-Negotiable)

All scripts and deployments follow strict security patterns:
- `set -euo pipefail` in every bash script
- No curl-to-shell patterns (download first, verify, then execute)
- SSH: key-only auth, no root login, Tailscale network only
- UFW firewall: default deny, SSH from Tailscale 100.64.0.0/10
- fail2ban: 3 retries, 1h ban
- auditd: monitors credentials directory
- systemd sandboxing: `ProtectSystem=strict`, `NoNewPrivileges`

**Never:**
- Print credentials or tokens in logs
- Use `cat` to display full credential files
- Skip auth/validation steps for convenience
- Use force push to main/master branch

## Important Files to Read First

When working on specific tasks, refer to these documents:

**Architecture & Planning:**
- `docs/ARCHITECTURE.md` — Understand the three-phase evolution
- `README.md` — Project status and quick reference
- `docs/SETUP.md` — VM rebuild procedures

**Integration & Configuration:**
- `docs/MCP_SERVERS.md` — MCP server research and patterns
- `docs/integrations/*.md` — Specific integration guides

**Security:**
- `.claude/projects/-home-gary-Projects-openclaw-enterprise/memory/security-patterns.md` — Security patterns (in auto memory)

**Deployment:**
- `scripts/deploy-design-partner.sh` — Full customer deployment flow
- `scripts/harden-vm.sh` — Security hardening implementation

## Phase-Specific Notes

### Phase 0 (Current)
- VM: KVM on debian host (Tailscale IP: 100.73.250.103)
- Access: Tailscale VPN + SSH tunnel for web UI
- Cost: $0 infrastructure (owned hardware)
- Purpose: Gary's assistant + integration scaffolding

### Phase 1 (Next)
- Target: Shukla Medical (orthopedic surgical devices)
- Architecture: Twilio (WhatsApp/SMS) → OpenClaw → Freshdesk/Epicor/FedEx
- Human-in-the-loop: Gary approves ERP writes initially
- Cost: ~$95-165/month (cloud VM + Twilio + AI API)

### Phase 2 (Future)
- Multi-tenant platform, per-customer isolation
- Container orchestration (K8s)
- Self-service onboarding
- Don't build until: Shukla validation + 2+ other companies interested

## Intelligent Model Switching

### Default Configuration
- **Default models**: DeepSeek (cost-saving mode)
  - Sonnet tier: `deepseek/deepseek-v3.2` (~$0.0003/M)
  - Opus tier: `deepseek/deepseek-r1` (~$0.002/M)
  - Haiku tier: `deepseek/deepseek-r1-0528:free` (FREE)

### When to Suggest Opus 4.6

**IMPORTANT**: You should proactively suggest switching to `anthropic/claude-opus-4.6` when you detect ANY of these scenarios:

#### 1. **Complex Architecture/System Design**
- Designing multi-component systems
- Making architectural decisions with long-term implications
- Refactoring large codebases
- Planning database schema changes that affect multiple tables

#### 2. **Hard Coding Problems**
- Debugging obscure errors with limited information
- Implementing complex algorithms (graph algorithms, optimization, parsing)
- Working with unfamiliar APIs or frameworks
- Code requiring deep domain knowledge (security, cryptography, distributed systems)
- Performance-critical optimizations

#### 3. **Data Transformation & Processing**
- Complex data migrations
- Writing intricate SQL queries with multiple joins/subqueries
- Building data pipelines with edge cases
- Parsing/transforming complex file formats

#### 4. **Critical Infrastructure**
- Security hardening scripts
- Production deployment automation
- Database migrations
- Anything that could cause data loss or downtime if wrong

#### 5. **User Explicitly Signals Difficulty**
- User says "this is tricky", "having trouble", "stuck on"
- Multiple failed attempts at solving the same problem
- User asks for help after trying themselves

### How to Suggest the Switch

When you detect one of the above scenarios, respond with:

```
🧠 **Opus 4.6 Recommended**: This task involves [reason]. I recommend switching to Claude Opus 4.6 for better accuracy.

To switch: Run `claude-use-opus` in your terminal, then restart this Claude Code session.

Alternatively, I can proceed with DeepSeek—it may take a bit more iteration.

What would you prefer?
```

### After Complex Task Completion

When the hard task is done, remind the user to switch back:

```
✅ Task complete! You can switch back to cost-saving mode with: `claude-use-deepseek`
```

### Quick Reference Commands

User can run these in their shell:
- `claude-use-deepseek` - Switch to DeepSeek (cost-saving)
- `claude-use-opus` - Switch to Opus 4.6 (max quality)
- `claude-use-claude` - Switch to Claude mixed (balanced)
- `claude-use-gpt` - Switch to GPT models
- `claude-model-status` - Check current model config

**Note**: After running a switch command, user must restart Claude Code for changes to take effect.

---

## Cost Tracking

With $60 OpenRouter credit:
- **DeepSeek v3.2**: ~180M tokens (ultra efficient!)
- **DeepSeek R1 (free)**: Unlimited tokens
- **Claude Opus 4.6**: ~4M tokens (use sparingly for hard problems)
- **Claude Sonnet 4.5**: ~6.7M tokens (balanced)

Strategy: Use DeepSeek by default, switch to Opus for critical/hard tasks, switch back after.
