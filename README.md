# Atomik Bot - AI Automation Platform

> Built on [OpenClaw](https://github.com/nicholasgriffintn/openclaw) (open source) | Phase 0 complete, recruiting design partners

## What is Atomik Bot?

An AI automation platform where every customer gets a **customizable workspace** — version-controlled markdown files that define how their AI behaves:

```
workspace/
├── AGENTS.md      → Custom agents (EmailTriageAgent, ResearchAgent, etc.)
├── SOUL.md        → AI personality and communication style
├── IDENTITY.md    → Role, boundaries, and permissions
├── TOOLS.md       → Available integrations (email, Slack, Google Sheets)
└── USER.md        → Context about the customer and their priorities
```

**Why this matters:** Unlike Lindy.ai, Relevance AI, or Dust.tt, Atomik Bot's AI behavior is transparent, auditable, and git-based. You can `git diff` your AI's configuration. No black boxes, no vendor lock-in.

## Current Status

| Metric | Status |
|--------|--------|
| **Phase** | 0 Complete — Personal assistant operational |
| **Next** | Phase 1 — Recruit 3-5 design partners |
| **Revenue** | $0 (pre-revenue) |
| **Infrastructure** | KVM VM + Tailscale + hardened systemd service |

## Phased Approach

| Phase | Goal | Pricing |
|-------|------|---------|
| **Phase 0** ✅ | Personal assistant validation | $0 |
| **Phase 1** (active) | 3-5 design partners, validate PMF | Free 8-week pilot, then $500/mo |
| **Phase 2** | Multi-tenant platform, self-serve | $0-799/mo tiered |
| **Phase 3** | Scale to $1M+ ARR | Enterprise pricing |

See [STRATEGY.md](STRATEGY.md) for full strategy, pricing, competitive analysis, and financial projections.

## Tech Stack

- **Runtime:** Node.js 22+ with OpenClaw (npm)
- **AI:** Claude API (Anthropic)
- **Infrastructure:** KVM VM (Phase 0) → Cloud VMs (Phase 1) → Kubernetes (Phase 2)
- **Security:** UFW, fail2ban, SSH hardening, auditd, systemd sandboxing
- **Network:** Tailscale VPN

## Key Documents

| Document | Purpose |
|----------|---------|
| [STRATEGY.md](STRATEGY.md) | Unified strategy, pricing, competitive analysis, projections |
| [WORKSPACE_FRAMEWORK.md](WORKSPACE_FRAMEWORK.md) | Core product differentiator explained |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Three-phase architecture evolution |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Week-by-week implementation plan |
| [docs/SETUP.md](docs/SETUP.md) | VM rebuild instructions |
| [RESTORE.md](RESTORE.md) | Disaster recovery guide |

## Design Partner Quick Start

```bash
# 1. Customize workspace for customer
./customize-workspace.sh acmecorp

# 2. Deploy cloud VM
./deploy-design-partner.sh acmecorp john@acme.com

# 3. Onboarding call + configure credentials
# 4. Weekly check-ins
```

## License

- **OpenClaw core:** Apache 2.0 (open source)
- **Atomik Bot (this repo):** Proprietary
- **Workspace framework:** Proprietary
- **Customer workspaces:** Customer-owned

---

**Status:** Phase 0 Complete | Last updated: 2026-02-08
