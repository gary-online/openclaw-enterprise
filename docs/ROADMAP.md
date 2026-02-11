# Atomik Bot Development Roadmap (v2)

**Updated:** 2026-02-09
**Owner:** Gary (Founder)
**Status:** Phase 0 Complete — Transitioning to Phase 1
**Related:** [WRAPPER_ARCHITECTURE_PLAN.md](WRAPPER_ARCHITECTURE_PLAN.md) | [ARCHITECTURE.md](ARCHITECTURE.md) | [MCP_SERVERS.md](MCP_SERVERS.md) | [../STRATEGY.md](../STRATEGY.md)

---

## Executive Summary

This roadmap outlines the path from a working personal AI assistant to a revenue-generating SaaS product focused on **B2B sales automation**. We validated the core platform (Phase 0), built a sales-rep workspace template, scaffolded the admin CLI, and connected all key integrations. Now we execute: recruit design partners, build the wrapper, and get to first revenue.

**Philosophy:** Deploy first, automate later. Build the product customers will pay for before building the platform to deliver it at scale.

**First target customer:** Full-cycle B2B Account Executives spending 70% of their time on admin instead of selling. At $100/hr effective rate, recovering 15 hours/week = $6,000/month in selling time — $500/month is a 12:1 ROI.

---

## Current State (as of 2026-02-09)

### What's Done

| Component | Status | Details |
|-----------|--------|---------|
| **Phase 0 VM** | Complete | OpenClaw 2026.2.9 on KVM VM (100.73.250.103) |
| **Integrations** | Complete | Slack, Discord, Gmail (Pub/Sub), Brave Search all operational |
| **Plugins** | 6/34 loaded | memory-core, slack, discord, device-pair, phone-control, talk-voice |
| **Security hardening** | Complete | UFW, fail2ban, SSH hardening, systemd sandboxing, auditd |
| **Sales-rep template** | Drafted | 6 workspace files in `workspace-template/sales-rep/` |
| **Default template** | Complete | 6 workspace files in `workspace-template/default/` |
| **Atomik CLI** | Scaffolded | `init`, `health`, `workspace lint/templates` commands working |
| **Agent team** | Complete | 17 Claude Code agents (6 execution + 11 consultant) |
| **Strategy docs** | Consolidated | STRATEGY.md, WRAPPER_ARCHITECTURE_PLAN.md (v3, 6-consultant reviewed) |
| **Deployment script** | Complete | `deploy-design-partner.sh` for cloud VM provisioning |

### What's Not Built Yet

| Component | Priority | Dependency |
|-----------|----------|------------|
| CRM integration (HubSpot) | High | Track 2 — needed for full sales-rep value |
| Accounting integration (QuickBooks) | Medium | Track 2 — pipeline context |
| Web app (React dashboard) | Medium | Track 3 — control plane for reps |
| `atomik deploy` command | High | Track 4 — port bash script to CLI |
| `atomik workspace sync` | High | Track 4 — safe workspace deployment |
| Workspace lint rules | Medium | Track 4 — quality enforcement |
| Legal framework (ToS, Privacy, DPA) | High | Required before first customer |
| Per-customer SSH keys | High | Security requirement |
| Encrypted backups | Medium | Security requirement |

---

## Phased Progression

| Phase | Timeline | Goal | Customers | Revenue | Status |
|-------|----------|------|-----------|---------|--------|
| **Phase 0** | Weeks 1-2 | Personal validation | 1 (Gary) | $0 | **Complete** |
| **Phase 1a** | Weeks 3-6 | Recruit design partners + build wrapper foundation | 0 | $0 | **Next** |
| **Phase 1b** | Weeks 7-10 | Free pilot deployments + CRM integration | 3-5 | $0 (free pilot) | Planned |
| **Phase 1c** | Weeks 11-14 | Convert to paid + web app MVP | 3-5 | $1,500-2,500/mo | Planned |
| **Phase 1d** | Weeks 15-18 | Polish + design partner ready | 3-5 | $1,500-2,500/mo | Planned |
| **Phase 2** | Weeks 19-24 | Platform + self-serve | 10-20 | $5,000-10,000/mo | Future |
| **Phase 3** | 2027 | Scale to $1M+ ARR | 100+ | $80K+/mo | Long-term |

---

## Phase 0: Personal Validation — COMPLETE

**Timeline:** Weeks 1-2 (completed 2026-02-09)

### Achievements

- [x] KVM VM rebuilt and operational (Ubuntu + Tailscale + OpenClaw)
- [x] OpenClaw gateway running as systemd user service (port 18789)
- [x] Slack integration configured and working (Socket Mode + bot pairing)
- [x] Discord integration configured and working
- [x] Gmail integration via Pub/Sub webhooks + Tailscale Funnel
- [x] Brave Search API configured
- [x] Security hardening applied (8-layer defense)
- [x] Default + sales-rep workspace templates created
- [x] Atomik CLI scaffolded (init, health, workspace commands)
- [x] Strategy consolidated, wrapper architecture planned (v3, 6-consultant review)
- [x] 17 Claude Code agents configured for development workflow

### Validation Criteria Met

- [x] Personal assistant saves 2+ hours/day
- [x] Workspace framework validated
- [x] Can demonstrate 5+ different use cases
- [x] Deployment scripts ready for Phase 1
- [x] Design partner program documented

---

## Phase 1a: Foundation + Recruitment (Weeks 3-6)

**Goal:** Build the product foundation (Track 1 + Track 4) while simultaneously recruiting design partners.

### Two parallel workstreams

#### Workstream 1: Build (Tracks 1 + 4)

**Track 1 — Sales-Rep Template Refinement:**
- [ ] Test all 5 agent behavioral modes on Phase 0 VM:
  - Inbox Triage (email webhook + `/triage` Slack command)
  - Meeting Prep (`/prep [meeting]` Slack command)
  - Follow-Up Drafter (`/followup [notes]` Slack command)
  - Pipeline Assistant (`/pipeline` Slack command)
  - Prospect Research (`/research [company]` Slack command)
- [ ] Iterate prompt engineering based on real testing
- [ ] Document which modes work at launch vs. after CRM integration
- [ ] Validate USER.md template captures the right sales rep context
- [ ] Interview 3-5 sales reps to validate persona and workflows

**Track 4 — Atomik CLI:**
- [ ] Implement `atomik deploy` command (port `deploy-design-partner.sh` to Node.js)
  - Interactive: collect customer info, select template
  - Generate unique SSH keypair per customer
  - Provision cloud VM (DigitalOcean)
  - Install Node.js + OpenClaw (pinned version) + security hardening
  - Enable required OpenClaw plugins
  - Apply selected workspace template
- [ ] Implement `atomik workspace sync` (safe sync protocol)
  - Pre-sync lint check
  - Remote backup before overwrite
  - Diff + confirmation prompt
  - Post-sync checksum verification
- [ ] Enhance `atomik workspace lint` with full rule set:
  - All 6 files present
  - No unfilled `[PLACEHOLDER]` tokens
  - Agent modes have required fields (trigger, plugins, status)
  - SOUL.md has tone/verbosity/proactivity
  - USER.md has timezone and working hours
  - TOOLS.md references at least one integration
- [ ] Customer JSON schema with `schemaVersion: 1`
- [ ] All CLI operations logged to audit trail

**Verification (end of Week 6):**
1. Apply sales-rep template to Phase 0 VM
2. Send test emails -> Inbox Triage categorizes correctly
3. Create meeting -> Meeting Prep generates brief (web research only)
4. `/followup` and `/research` Slack commands work
5. `atomik init` creates `~/.atomik/` with config.json
6. `atomik health` pings Phase 0 VM (green status)
7. `atomik workspace lint` passes on sales-rep template, fails on incomplete template

#### Workstream 2: Recruit (Design Partners)

**Target:** 3-5 full-cycle B2B Account Executives from warm network

- [ ] Identify 20+ prospects from warm network (former colleagues, LinkedIn)
- [ ] Prioritize top 10 by pain point fit
- [ ] Send personalized outreach messages
- [ ] Conduct 30-minute screening calls (validate: repetitive tasks, willingness to pay, feedback quality)
- [ ] Select 3-5 best-fit candidates
- [ ] Each partner commits to:
  - 8-week free pilot
  - Weekly 30-min feedback calls
  - $500/month after pilot if value proven

**Qualification criteria:**
- Repetitive admin tasks (email, CRM, meeting prep, pipeline reporting)
- Uses email + Slack + CRM (HubSpot or Salesforce preferred)
- Would pay $500/month for 10+ hours saved per week
- Can articulate problems clearly (good feedback quality)

---

## Phase 1b: Pilot Deployments + Integrations (Weeks 7-10)

**Goal:** Deploy to design partners and build CRM integration to unlock full sales-rep value.

### Track 2 — CRM & Accounting Integration

- [ ] Build adapter interface + unified data model (`Deal`, `Contact`, `Activity`, `Invoice`)
- [ ] HubSpot adapter (read-only):
  - OAuth 2.0 authentication
  - Read deals/opportunities (stage, amount, close date)
  - Read contacts (name, email, company, last activity)
  - Read activities (emails, calls, meetings logged)
  - Search across objects
  - Webhook for deal stage changes
- [ ] QuickBooks adapter (read-only):
  - Read invoice status (sent, viewed, paid, overdue)
  - Read customer payment history
  - Surface overdue invoices in pipeline context
- [ ] Test CRM data flowing into Meeting Prep + Pipeline Assistant modes
- [ ] Test accounting data surfacing in pipeline context

### Track 4 — Customer Deployments

Per-partner deployment (using `atomik deploy`):
- [ ] Provision dedicated VM per partner (2 vCPU, 4GB RAM, DigitalOcean)
- [ ] Install Node.js + OpenClaw (pinned version) + security hardening
- [ ] Create dual-user access (service user `openclaw` + admin user `atomik-admin`)
- [ ] Enable required OpenClaw plugins (memory-core, slack, gmail, workflows)
- [ ] Configure channels (Slack, email)
- [ ] Apply sales-rep workspace template
- [ ] Conduct 2-hour customization session per partner
- [ ] Conduct 1-hour training session per partner
- [ ] Set up monitoring and weekly feedback calls

### Security Prerequisites (before first deployment)

- [ ] Per-customer SSH keypair generation
- [ ] Credential isolation (dual-user on customer VMs)
- [ ] Audit logging for all CLI operations
- [ ] OpenClaw version pinning in deploy

### Legal Prerequisites (start in parallel)

- [ ] Draft Terms of Service
- [ ] Draft Privacy Policy (CCPA-compliant minimum)
- [ ] Draft Data Processing Agreement
- [ ] Draft design partner pilot agreement
- [ ] Family attorney review begins

**Verification (end of Week 10):**
1. All 3-5 partners have working deployments
2. Each partner uses OpenClaw 3+ times per week
3. HubSpot OAuth flow completes, deal data syncs
4. Meeting Prep mode includes CRM deal context
5. Pipeline Assistant generates summary with real CRM data
6. `atomik deploy` provisions VM with dual-user access
7. `atomik workspace sync` follows safe sync protocol
8. All operations logged to audit trail

---

## Phase 1c: Revenue + Web App (Weeks 11-14)

**Goal:** Start charging design partners and build the web app control plane.

### Revenue Conversion

- [ ] Send conversion emails to partners (end of free pilot)
- [ ] Start charging $500/month
- [ ] Set up payment collection (Stripe invoicing, manual)
- [ ] Target: 60%+ conversion (at least 2-3 paying partners)

### Track 2 — Integration Extensions

- [ ] Salesforce adapter (read-only)
- [ ] CRM write support (suggest updates, with approval)
- [ ] Xero adapter (read-only)
- [ ] Webhook handlers for CRM events
- [ ] Integration testing across adapters

### Track 3 — Web App MVP

- [ ] Next.js project scaffolding + auth (Google OAuth)
- [ ] Dashboard view (morning briefing):
  - Today's meetings with prep status
  - Urgent emails flagged by triage
  - Deals needing attention
  - Bot activity summary
- [ ] Inbox triage view + approval workflow
- [ ] Drafts view (approve/edit bot-drafted emails)
- [ ] Pipeline view (Kanban from CRM data)
- [ ] Atomik API layer (Express/Fastify) connecting web app to OpenClaw

### Weekly Feedback Collection

Every week, collect from each partner:
- What tasks did Atomik complete successfully?
- What tasks failed or were frustrating?
- What new capabilities would be most valuable?
- How many hours did Atomik save you this week?
- Net Promoter Score

**Verification (end of Week 14):**
1. At least 2 paying customers ($1,000+ MRR)
2. Web app dashboard shows morning briefing with real data
3. Pipeline Kanban view displays deals from HubSpot/Salesforce
4. Inbox view shows triaged emails with approve/reject for drafts
5. API layer successfully connects web app to OpenClaw on VM

---

## Phase 1d: Polish + Design Partner Ready (Weeks 15-18)

**Goal:** Complete the platform, pass security review, finalize legal docs.

### Track 3 — Web App Polish

- [ ] Settings view (visual workspace editor: SOUL.md, USER.md via UI controls)
- [ ] Activity/audit log view
- [ ] Real-time updates (WebSocket)
- [ ] Mobile-responsive design
- [ ] Error handling + loading states

### Security Blockers (all must pass)

1. [ ] Credential isolation (dual-user, 0600 permissions)
2. [ ] Legal framework finalized (ToS, Privacy Policy, DPA signed)
3. [ ] Encrypted backups (daily, AES-256, S3/B2)
4. [ ] Per-customer SSH keys (unique, quarterly rotation documented)
5. [ ] Audit logging (append-only, weekly review procedure)
6. [ ] Operator machine security (0700 permissions, FDE, screen lock)
7. [ ] Safe workspace sync (lint + backup + diff + confirm + checksum)
8. [ ] Incident response plan written
9. [ ] OpenClaw version pinning (not `@latest`)

### Other Deliverables

- [ ] End-to-end testing: `atomik deploy` -> customer accesses web app -> bot triages email -> rep approves draft -> email sends
- [ ] Onboarding guide for design partners
- [ ] Demo script and walkthrough video
- [ ] ROI case studies from partner feedback

**Gate:** All 9 security blockers must pass before accepting new customers.

**Verification (end of Week 18):**
1. Complete platform: web app + bot + CRM + CLI
2. Security hardened and legally ready
3. `atomik health --all` shows all VMs healthy
4. CRM data flows bidirectionally (read at launch, write with approval)
5. Onboarding guide tested with a non-technical user

---

## Phase 2: Platform + Self-Serve (Weeks 19-24)

**Prerequisite:** 2+ paying customers, clear product direction, confidence in scaling to 20+ customers.

### Phase 2a: Platform Build (Weeks 19-22)

- [ ] Multi-tenant PostgreSQL database (tenant isolation)
- [ ] Kubernetes cluster deployment (GKE/EKS)
- [ ] Self-serve signup and onboarding flow
- [ ] Stripe billing integration (subscriptions + usage metering)
- [ ] Web dashboard enhancements (team management, usage analytics)
- [ ] Admin monitoring (Prometheus + Grafana)

### Phase 2b: Migration (Weeks 23-24)

- [ ] Migrate existing design partners from VMs to platform
- [ ] Zero-downtime migration with rollback plan
- [ ] Decommission old VMs after 30-day snapshot retention
- [ ] Open self-serve signup to public

### Phase 2 Success Criteria

- [ ] Self-serve signup working end-to-end
- [ ] Platform handles 10+ concurrent tenants
- [ ] Billing integration functional in production
- [ ] 10-20 paying customers
- [ ] $5,000-10,000 MRR

---

## Phase 3: Scale (2027)

**Prerequisite:** $100K+ ARR, product-market fit confirmed

- [ ] Raise pre-seed/seed ($500K-$1M)
- [ ] Hire 1-2 engineers + 1 SDR
- [ ] Enterprise motion (SOC 2 Type II, SSO, HIPAA BAA)
- [ ] Additional workspace templates (recruiting, customer success, legal)
- [ ] Template marketplace
- [ ] Geographic expansion (UK/EU)
- [ ] Target: 100+ customers, $1M+ ARR

---

## Value Delivery Timeline

Shows when each sales-rep capability becomes available:

| Capability | Hours Saved/Week | Available At |
|-----------|-----------------|-------------|
| Email triage & categorization | 5-8 hrs | Phase 1b (launch) |
| Meeting prep & research | 3-4 hrs | Phase 1b (launch) |
| Prospect research (on-demand) | 2-3 hrs | Phase 1b (launch) |
| Follow-up email drafting | 2-3 hrs | Phase 1b (launch) |
| CRM data entry suggestions | 3-5 hrs | Phase 1b (after HubSpot adapter) |
| Pipeline reporting & summaries | 2-3 hrs | Phase 1b (after HubSpot adapter) |
| Web dashboard & approvals | N/A (UX) | Phase 1c |
| Visual workspace editor | N/A (UX) | Phase 1d |
| **Total at launch (no CRM)** | **10-15 hrs** | **~$1,000-1,500/week value** |
| **Total with CRM** | **15-23 hrs** | **~$1,500-2,300/week value** |

---

## Investment Required

### Phase 1 (Weeks 3-18)
- **Infrastructure:** $50-150/month (Phase 0 VM + 3-5 partner VMs at ~$24/mo each)
- **API costs:** $200-500/month (Anthropic, Brave Search)
- **Tools:** $100/month (monitoring, analytics)
- **Legal:** $1,000-3,000 one-time (family attorney review)
- **Total:** ~$500-800/month + legal one-time

### Phase 2 (Weeks 19-24)
- **Infrastructure:** $500-1,000/month (Kubernetes, database, Redis)
- **API costs:** $500-1,000/month
- **Marketing:** $500/month (content, initial ads)
- **Total:** ~$1,500-2,500/month

### Revenue Targets
- Week 11: First paying customer ($500 MRR)
- Week 14: 2-3 paying customers ($1,000-1,500 MRR)
- Week 18: 3-5 paying customers ($1,500-2,500 MRR)
- Week 24: 10-20 customers ($5,000-10,000 MRR)

---

## Risk Register

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Can't recruit design partners | Medium | High | Use Phase 0 as personal proof; leverage warm network; lower barrier (free pilot) |
| Partners don't convert to paid | Medium | High | Set expectations upfront; demonstrate ROI weekly; qualify budget authority before onboarding |
| CRM integration takes too long | Medium | Medium | Launch without CRM (still 60% value); prioritize HubSpot (easier API) |
| Platform build delays | High | Medium | Stay on Phase 1 VMs longer; manual ops acceptable for 5-10 customers |
| LLM cost increases | Medium | High | Multi-model support; track API costs per customer from day one |
| Security breach | Low | Critical | 9-point security checklist; dedicated VMs (no data mixing); incident response plan |

---

## Decision Points

### Week 10: Continue building?
- **Yes if:** 3+ design partners deployed, at least 2 showing engagement
- **Pause if:** <2 partners, unclear value proposition

### Week 14: Start charging?
- **Yes if:** Partners report 5+ hours saved/week, positive feedback
- **Adjust if:** Value lower than expected (consider lower price or different vertical)

### Week 18: Build platform (Phase 2)?
- **Yes if:** 2+ paying customers, clear product direction, demand exceeds manual capacity
- **Stay boutique if:** 0-1 paying, unclear what customers want, enjoying high-touch model

### Week 24: Raise funding?
- **Yes if:** 10+ customers, growing MRR, clear path to 50+ customers
- **Bootstrap if:** Profitable at current scale, no rush to grow

---

## What NOT to Build (Phase 1)

- No database (JSON files until 10+ customers)
- No Stripe integration (manual invoicing for 5 customers)
- No CI/CD pipeline (manual deploys acceptable)
- No self-serve signup (white-glove onboarding only)
- No marketing website yet (Carrd/Notion page for outreach)
- No CRM write access at launch (read-only first)
- No mobile app (web app is mobile-responsive)
- No template marketplace (single sales-rep template first)

---

## Files & Directories

| Path | Purpose |
|------|---------|
| `workspace-template/sales-rep/` | Sales-rep workspace files (6 files) |
| `workspace-template/default/` | Default generic template (6 files) |
| `atomik-cli/` | Admin CLI (Node.js, v0.1.0) |
| `atomik-cli/src/commands/` | CLI commands (init, health, workspace) |
| `atomik-cli/src/lib/` | Config, SSH, workspace lint/templates |
| `deploy-design-partner.sh` | Bash deployment script (to be ported to CLI) |
| `scripts/` | VM setup, hardening, service configuration |
| `docs/WRAPPER_ARCHITECTURE_PLAN.md` | Detailed 4-track architecture (v3) |
| `docs/ARCHITECTURE.md` | Phase 0/1/2 infrastructure diagrams |
| `STRATEGY.md` | Unified business strategy |

---

## Document History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-02-07 | Initial roadmap with generic phased approach |
| 2.0 | 2026-02-09 | Major rewrite: aligned with wrapper architecture plan (v3), updated to reflect Phase 0 completion, sales-rep vertical focus, 4-track build order, current integrations state, atomik-cli scaffolding, 9-point security checklist |
