# TOOLS.md - Local Notes

This is Atomik's cheat sheet for Gary's infrastructure and tool configuration.

## SSH Hosts

- **openclaw-vm** — Ubuntu VM running OpenClaw gateway
  - User: gary
  - Access via Tailscale (use `tailscale status` for current IP)
  - Bash alias on debian host: `ssh gary@<TAILSCALE-IP>`

- **debian** — Main development host, KVM hypervisor
  - Tailscale connected

## Bash Aliases (on debian host)

- `openclaw-tunnel` — Opens SSH tunnel to VM port 18789 for web UI access
- `run-openclaw-vm` — Starts the KVM VM via virsh

## Services

- **openclaw-gateway** — systemd user service on openclaw-vm
  - Port: 18789
  - Restart: `systemctl --user restart openclaw-gateway`
  - Status: `systemctl --user status openclaw-gateway`
  - Logs: `journalctl --user -u openclaw-gateway`

## APIs Configured

- **LLM API (OpenRouter or Anthropic)** — AI model API, key in `~/.openclaw/credentials/.env`
- **Brave Search** — Web search API, key in `~/.openclaw/credentials/.env`

## Web UI

- Access via SSH tunnel: `http://localhost:18789`
- Chat session: `http://localhost:18789/chat?session=main`

## Security Tools (on openclaw-vm)

- **UFW** — Firewall, SSH from Tailscale subnet only
- **fail2ban** — SSH brute-force protection
- **auditd** — File access monitoring
- **unattended-upgrades** — Automatic security patches

## Git

- Repo: `gary-online/openclaw-enterprise` (private, GitHub)
- On VM: `~/.openclaw/workspace`
- On debian host: `~/Projects/openclaw-enterprise`

## Integrations (Not Yet Configured)

- Email (IMAP/SMTP) — needed for Phase 1
- Slack — guide at `docs/integrations/SLACK.md`
- Calendar — not configured
- CRM — not configured

---

Update this as new tools and integrations come online.
