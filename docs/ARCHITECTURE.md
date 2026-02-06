# OpenClaw Enterprise Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     OPENCLAW ENTERPRISE                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   ┌─────────────────┐                  ┌──────────────────────┐ │
│   │  linux-laptop   │                  │       debian         │ │
│   │  100.71.11.69   │                  │    100.126.130.17    │ │
│   │                 │    Tailscale     │                      │ │
│   │  Development    │◄────────────────►│    Development       │ │
│   │  (mobile)       │       VPN        │    (primary)         │ │
│   │                 │                  │                      │ │
│   └────────┬────────┘                  └──────────┬───────────┘ │
│            │                                      │              │
│            │         ┌──────────────┐             │              │
│            └────────►│    GitHub    │◄────────────┘              │
│                      │   (private)  │                            │
│                      │              │                            │
│                      │ gary-online/ │                            │
│                      │ openclaw-    │                            │
│                      │ enterprise   │                            │
│                      └──────┬───────┘                            │
│                             │                                    │
│                             ▼                                    │
│                  ┌──────────────────────┐                       │
│                  │     openclaw-vm      │                       │
│                  │    100.70.114.86     │                       │
│                  │                      │                       │
│                  │  ┌────────────────┐  │                       │
│                  │  │    Docker      │  │                       │
│                  │  │   Container    │  │                       │
│                  │  │                │  │                       │
│                  │  │   OpenClaw     │  │                       │
│                  │  │   Gateway      │  │                       │
│                  │  │                │  │                       │
│                  │  │  Port 8080     │  │                       │
│                  │  └────────────────┘  │                       │
│                  │                      │                       │
│                  │  ~/.openclaw/        │                       │
│                  │  └── workspace/      │◄── Synced from GitHub │
│                  │      ├── AGENTS.md   │                       │
│                  │      ├── SOUL.md     │                       │
│                  │      └── ...         │                       │
│                  └──────────────────────┘                       │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Components

### 1. Development Machines

| Machine | Tailscale IP | Purpose |
|---------|--------------|---------|
| **debian** (Desktop) | 100.126.130.17 | Primary development, VM host |
| **linux-laptop** | 100.71.11.69 | Mobile development |

Both machines have:
- Git installed
- GitHub CLI (`gh`) authenticated
- Clone of `gary-online/openclaw-enterprise` repo
- Tailscale VPN for secure access

### 2. OpenClaw VM

| Property | Value |
|----------|-------|
| **Hostname** | openclaw-vm |
| **Tailscale IP** | 100.70.114.86 |
| **Local IP** | 192.168.122.110 |
| **SSH User** | gary |
| **Container** | ghcr.io/openclaw/openclaw:latest |
| **Port** | 8080 (mapped to 18789 internal) |

The VM provides:
- Isolated environment for AI agent execution
- Docker containerization for additional security
- Persistent workspace synced with GitHub

### 3. GitHub Repository

| Property | Value |
|----------|-------|
| **URL** | https://github.com/gary-online/openclaw-enterprise |
| **Visibility** | Private |
| **Branch** | main |

The repository contains:
- OpenClaw workspace configuration
- Business plan and strategy documents
- Custom skills (future)
- Documentation

## Security Model

```
┌─────────────────────────────────────────────────────────────────┐
│                     SECURITY LAYERS                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   Layer 1: Tailscale VPN                                        │
│   ├── All traffic encrypted                                     │
│   ├── Devices authenticated via Tailscale account               │
│   └── No public IP exposure                                     │
│                                                                  │
│   Layer 2: Virtual Machine Isolation                            │
│   ├── OpenClaw runs in separate VM                              │
│   ├── Host system protected from AI agent actions               │
│   └── Can snapshot/restore VM state                             │
│                                                                  │
│   Layer 3: Docker Containerization                              │
│   ├── OpenClaw runs in container                                │
│   ├── Limited filesystem access                                 │
│   └── Network isolation possible                                │
│                                                                  │
│   Layer 4: Git-based Secrets Management                         │
│   ├── .gitignore excludes sensitive files                       │
│   ├── API keys stored only on VM                                │
│   └── No secrets in repository                                  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

### Editing Workflow
```
Developer (Laptop/Desktop)
    │
    ├── 1. Edit files locally
    │       └── ~/Projects/openclaw-enterprise/
    │
    ├── 2. Commit and push
    │       └── git add -A && git commit -m "msg" && git push
    │
    ▼
GitHub Repository
    │
    ├── 3. SSH to VM
    │       └── ssh gary@100.70.114.86
    │
    ▼
OpenClaw VM
    │
    ├── 4. Pull changes
    │       └── cd ~/.openclaw/workspace && git pull
    │
    └── 5. OpenClaw picks up new configuration
```

### OpenClaw Execution
```
User Message (Slack/Teams/CLI)
    │
    ▼
OpenClaw Gateway (Docker)
    │
    ├── Reads workspace config (AGENTS.md, SOUL.md, etc.)
    ├── Processes with AI model (Claude)
    ├── Executes tools (browser, file ops, etc.)
    │
    ▼
Response to User
```

## Network Diagram

```
                    INTERNET
                        │
                        │ (Tailscale relay if needed)
                        │
        ┌───────────────┼───────────────┐
        │               │               │
        ▼               ▼               ▼
┌───────────────┐ ┌───────────────┐ ┌───────────────┐
│    Laptop     │ │    Desktop    │ │  OpenClaw VM  │
│  100.71.11.69 │ │100.126.130.17 │ │ 100.70.114.86 │
└───────────────┘ └───────┬───────┘ └───────────────┘
                          │
                          │ (libvirt/KVM)
                          │
                          ▼
                  ┌───────────────┐
                  │  OpenClaw VM  │
                  │192.168.122.110│
                  │   (local)     │
                  └───────────────┘
```

## Port Mappings

| Service | Host Port | Container Port | Binding |
|---------|-----------|----------------|---------|
| OpenClaw Gateway | 8080 | 18789 | 127.0.0.1 (localhost only) |

## File Locations

### On VM
| Path | Purpose |
|------|---------|
| `~/.openclaw/` | OpenClaw configuration root |
| `~/.openclaw/workspace/` | Workspace (synced with GitHub) |
| `~/.openclaw/credentials/` | API keys and tokens (NOT in git) |

### On Development Machines
| Path | Purpose |
|------|---------|
| `~/Projects/openclaw-enterprise/` | Git repository clone |

## Credentials (Not in Git)

The following are stored only on the VM and never committed:

- `ANTHROPIC_API_KEY` - Claude API access
- `BRAVE_API_KEY` - Brave Search API
- Slack/Teams tokens (when configured)
- Any OAuth tokens
