# OpenClaw Enterprise

AI-powered automation gateway for workplace productivity.

## Overview

This repository contains the workspace configuration and custom skills for OpenClaw Enterprise Solutions - an AI automation platform that integrates with Slack, Microsoft Teams, and other workplace tools.

## Structure

```
workspace/
├── AGENTS.md          # Agent behavior instructions
├── SOUL.md            # Bot personality configuration
├── TOOLS.md           # Available tools documentation
├── IDENTITY.md        # Bot identity settings
├── USER.md            # User preferences
├── Business_Plan.md   # Business strategy document
└── skills/            # Custom skills (coming soon)
    ├── email-agent/
    └── excel-agent/
```

## Development

### Prerequisites
- OpenClaw installed and running
- Node.js 22+
- Docker (for sandboxed execution)

### Remote Access
This workspace is synced from a VM. Access via:
- Tailscale: `ssh gary@100.70.114.86`
- Local: `ssh gary@192.168.122.110`

### Workflow
1. Edit files locally or via SSH
2. Commit and push to GitHub
3. Pull on VM to update OpenClaw workspace

## Security

- **Never commit secrets** (.env, API keys, tokens)
- The VM provides isolation for running AI agents
- Docker containers add additional sandboxing

## License

Private - All rights reserved.
