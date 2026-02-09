# Atomik Bot - Project Instructions for Claude Code

## Brand
- **Product name:** Atomik Bot
- **AI assistant name:** Atomik
- **Built on:** OpenClaw (open source npm package) — keep "OpenClaw" for CLI/software references only
- **Domain:** atomikbot.io

## Architecture
- **Phase 0 (current):** Personal assistant on KVM VM (bare-metal Node.js, NOT containerized)
- **Phase 1 (next):** Design partner VMs on Digital Ocean/AWS (bare-metal Node.js + systemd)
- **Phase 2 (future):** Multi-tenant Kubernetes
- All Docker references have been removed project-wide

## Infrastructure
- **debian host:** Development machine, runs KVM hypervisor
- **openclaw-vm:** Ubuntu VM running OpenClaw gateway (systemd user service on port 18789)
- **Tailscale VPN:** Connects all machines (subnet 100.64.0.0/10)
- **GitHub:** gary-online/openclaw-enterprise (private repo)
- Workspace on VM: `~/.openclaw/workspace`

## Key Commands
- Restart service: `ssh gary@<VM-IP> "systemctl --user restart openclaw-gateway"`
- Pull on VM: `ssh gary@<VM-IP> "cd ~/.openclaw/workspace && git pull"`
- SSH tunnel (run from debian host): `openclaw-tunnel` alias
- Start VM: `run-openclaw-vm` alias

## Security Rules
- All scripts use `set -euo pipefail`
- Never `cat` full credential files — use `grep KEY_NAME` to verify presence
- Never print auth tokens to stdout
- Never disable authentication, even temporarily
- Never commit secrets to git — check `.gitignore`
- Use download-then-execute pattern (mktemp) instead of `curl | sh`
- Escape user input for sed via `escape_sed()` function
- See `memory/security-patterns.md` for detailed patterns

## Strategy
- **Single source of truth:** `STRATEGY.md`
- **Pricing:** Free 8-week pilot, then $500/mo (design partners)
- **Target customer (Phase 1):** SMB, 20-100 employees
- **Competitors:** Lindy.ai, Relevance AI, Dust.tt, n8n, Make (NOT Intercom/Zendesk)
- Archived planning docs are in `archive/` — don't reference them as current

## Workspace Framework (core differentiator)
Customer-facing workspace files that define AI behavior:
- `AGENTS.md` — Agent definitions and workspace instructions
- `SOUL.md` — AI personality and communication style
- `IDENTITY.md` — Name, role, vibe
- `TOOLS.md` — Local tool and integration configuration
- `USER.md` — Context about the user

## systemd Service Notes
- User service (not system service) — cannot use ProtectSystem, ProtectHome, ProtectKernel*, PrivateTmp
- Node.js V8 JIT incompatible with SystemCallFilter=@system-service and MemoryDenyWriteExecute=yes
- Safe directives: NoNewPrivileges, RestrictSUIDSGID, LockPersonality

## Git Workflow
- Work on `main` branch
- After committing, push to GitHub, then pull on VM and restart service
- Commit messages: concise, descriptive, include Co-Authored-By for Claude
