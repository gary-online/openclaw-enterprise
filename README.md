# OpenClaw Enterprise

AI-powered automation gateway for workplace productivity.

## Overview

This repository contains the workspace configuration and custom skills for OpenClaw Enterprise Solutions - an AI automation platform that integrates with Slack, Microsoft Teams, and other workplace tools.

## Quick Links

| Document | Description |
|----------|-------------|
| [Business Plan](Business_Plan.md) | Full business strategy and market analysis |
| [Architecture](docs/ARCHITECTURE.md) | System architecture and infrastructure |
| [Workflow Guide](docs/WORKFLOW.md) | Daily development workflow |
| [Setup Guide](docs/SETUP.md) | New machine setup instructions |
| [Roadmap](docs/ROADMAP.md) | Development roadmap and phases |

## Repository Structure

```
openclaw-enterprise/
├── README.md              # This file
├── Business_Plan.md       # Business strategy document
├── .gitignore             # Git ignore rules
│
├── docs/                  # Documentation
│   ├── ARCHITECTURE.md    # System architecture
│   ├── WORKFLOW.md        # Development workflow
│   ├── SETUP.md           # New machine setup
│   └── ROADMAP.md         # Development roadmap
│
├── AGENTS.md              # Agent behavior instructions
├── SOUL.md                # Bot personality configuration
├── TOOLS.md               # Available tools documentation
├── IDENTITY.md            # Bot identity settings
├── USER.md                # User preferences
├── BOOTSTRAP.md           # Initial setup instructions
├── HEARTBEAT.md           # Periodic check configuration
└── OPENCLAW_BRIEFING_PROMPT.md  # AI briefing document
```

## Quick Start

### From Any Machine with Tailscale

```bash
# SSH to the VM
ssh gary@100.70.114.86

# Access OpenClaw TUI
docker exec -it openclaw openclaw
```

### Development Workflow

```bash
# Clone the repo
gh repo clone gary-online/openclaw-enterprise
cd openclaw-enterprise

# Make changes
nano Business_Plan.md

# Commit and push
git add -A && git commit -m "Update" && git push

# Sync to VM
ssh gary@100.70.114.86 "cd ~/.openclaw/workspace && git pull"
```

## Infrastructure

| Component | Address | Purpose |
|-----------|---------|---------|
| **Desktop** | 100.126.130.17 | Primary dev, VM host |
| **Laptop** | 100.71.11.69 | Mobile dev |
| **VM** | 100.70.114.86 | OpenClaw runtime |
| **GitHub** | gary-online/openclaw-enterprise | Source control |

## Security

- **Never commit secrets** (.env, API keys, tokens)
- The VM provides isolation for running AI agents
- Docker containers add additional sandboxing
- Tailscale provides encrypted VPN access

## Current Status

| Component | Status |
|-----------|--------|
| OpenClaw Gateway | Running |
| Claude API | Configured |
| Brave Search | Configured |
| Tailscale VPN | Connected (3 devices) |
| GitHub Sync | Active |
| Slack Integration | Not configured |
| Teams Integration | Not configured |

## License

Private - All rights reserved.
