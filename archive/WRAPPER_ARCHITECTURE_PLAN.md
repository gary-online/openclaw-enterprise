# Atomik Bot — Wrapper Architecture Plan (v3)

**Updated:** 2026-02-09
**Reviewed by:** Technical Architect, SaaS Business Consultant, Security Consultant, OpenClaw Ecosystem Expert, Financial Advisor, Legal/Compliance Consultant
**Verdict:** Unanimous APPROVE WITH CHANGES (all incorporated below)

---

## Context

**The mission:** Eliminate office grunt work for high-earning professionals. Sales reps spend 70% of their time on non-selling activities — CRM updates, follow-up emails, meeting prep, pipeline reports, scheduling. That's ~$1,500-2,300/week in lost selling time (at $100/hour for a $200K+ OTE rep). Atomik Bot gives them an AI assistant that handles the admin so they can close.

**The gap today:** We have OpenClaw running on a KVM VM with Slack, Gmail, and Discord integrations working. The workspace template system (6 markdown files) defines AI behavior. But there's zero proprietary application code, no industry-specific templates, no CRM/accounting integration, no web interface, and no way to deploy/manage multiple customers without SSH-ing into VMs manually.

**This plan:** Four parallel tracks — the product (sales rep template), the integrations (CRM + accounting), the interface (web app), and the plumbing (CLI).

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    Atomik Bot Platform                          │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │  Web App      │  │  Atomik CLI  │  │  Slack / Email / SMS │  │
│  │  (React)      │  │  (admin)     │  │  (user channels)     │  │
│  │              │  │              │  │                      │  │
│  │  - Dashboard  │  │  - deploy    │  │  - Commands          │  │
│  │  - Approvals  │  │  - health    │  │  - Notifications     │  │
│  │  - Pipeline   │  │  - sync      │  │  - Triage alerts     │  │
│  │  - Settings   │  │  - validate  │  │                      │  │
│  └──────┬───────┘  └──────┬───────┘  └──────────┬───────────┘  │
│         │                 │                      │              │
│  ┌──────┴─────────────────┴──────────────────────┴───────────┐  │
│  │                   Atomik API Layer                        │  │
│  │  (Express/Fastify — REST + WebSocket)                     │  │
│  │  Auth, Customer Management, Workspace Ops, Webhooks       │  │
│  └──────────────────────────┬────────────────────────────────┘  │
│                             │                                   │
│  ┌──────────────────────────┴────────────────────────────────┐  │
│  │              Integration Layer (our IP)                    │  │
│  │                                                           │  │
│  │  ┌─────────┐  ┌───────────┐  ┌────────────┐  ┌────────┐ │  │
│  │  │ CRM     │  │ Accounting│  │ Calendar   │  │ Future │ │  │
│  │  │ Adapter │  │ Adapter   │  │ Adapter    │  │ ...    │ │  │
│  │  │         │  │           │  │            │  │        │ │  │
│  │  │ SF/Hub  │  │ QB/Xero   │  │ GCal/O365  │  │        │ │  │
│  │  └─────────┘  └───────────┘  └────────────┘  └────────┘ │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │              Workspace Framework (our IP)                 │  │
│  │  AGENTS.md │ SOUL.md │ IDENTITY.md │ TOOLS.md │ USER.md  │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │              OpenClaw (open source core)                  │  │
│  │  AI Gateway │ Plugin System │ Agent Runtime │ CLI/API     │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Track 1: Sales Rep Workspace Template (THE PRODUCT)

**Why this is Track 1:** This is what customers pay for. The template is what turns a generic AI gateway into "your sales assistant that knows your pipeline, your tone, and your workflow."

**Target persona:** Full-cycle B2B Account Executives earning $100-300K+ OTE, selling $50K+ ACV deals, spending 70% of their time on admin instead of selling.

**Market data:**
- Sales reps spend only 28-30% of their time actually selling (Salesforce/Gartner)
- CRM automation reduces admin tasks by up to 80%
- Sales teams save 4-6 hours/week by eliminating manual data entry
- At $100/hour effective rate, recovering 15 hours/week = $6,000/month in selling time — $500/month is a 12:1 ROI

### How OpenClaw Agents Actually Work

**Important architectural note:** OpenClaw does not spin up separate processes for each "agent." The agents defined in AGENTS.md are **behavioral modes** — prompt engineering that tells the AI "when this situation arises, adopt this persona and follow these instructions." The AI reads all workspace files as context and role-plays accordingly.

This means:
- Agents don't "run" autonomously — they need **triggers** (Slack command, email webhook, cron job, or user request)
- "Agent coordination" happens within a single LLM conversation, not between separate services
- Each agent's capabilities depend on which **OpenClaw plugins** are enabled
- The workspace files are the product — they encode expert knowledge about sales workflows

### What the Template Includes

Six workspace files customized for sales workflows:

#### `SOUL.md` — Sales assistant personality
- **Tone:** Direct, results-oriented, respects the rep's time
- **Proactivity:** High — surface follow-up opportunities, flag stale deals, prep for upcoming meetings when triggered
- **Verbosity:** Concise — bullet points over paragraphs, action items over analysis
- **Values:** Pipeline accuracy, customer responsiveness, time protection

#### `AGENTS.md` — Sales behavioral modes

Five agent personas the AI adopts based on context:

- **Inbox Triage mode** — Categorize emails: prospect replies (hot), internal (batch), newsletters (archive). Flag anything from open deals as urgent
  - *Trigger:* Email webhook (Gmail plugin) or `/triage` Slack command
  - *Requires:* Gmail plugin enabled, memory-core plugin for learning triage rules
  - *Status at launch:* Fully functional

- **Meeting Prep mode** — Before each call: pull deal history from CRM, research prospect's company (news, earnings, LinkedIn), generate talking points and objection handlers
  - *Trigger:* Calendar webhook (30 min before meeting) or `/prep [meeting]` Slack command
  - *Requires:* Gmail plugin, web search (Brave), CRM adapter (Track 2)
  - *Status at launch:* Functional (web research + email history). CRM data available once Track 2 ships

- **Follow-Up Drafter mode** — After calls/meetings: draft follow-up email based on meeting notes, next steps, timeline commitments
  - *Trigger:* `/followup [notes]` Slack command or post-meeting prompt
  - *Requires:* Gmail plugin (draft + send with approval)
  - *Status at launch:* Fully functional

- **Pipeline Assistant mode** — Suggest CRM updates based on email/calendar activity, flag deals going cold, generate weekly pipeline summary
  - *Trigger:* `/pipeline` Slack command or scheduled weekly summary (OpenClaw workflow plugin)
  - *Requires:* CRM adapter (Track 2), memory-core plugin
  - *Status at launch:* Email-based pipeline analysis functional. CRM read/write available once Track 2 ships

- **Prospect Research mode** — On demand: company profile, key contacts, tech stack, recent news, competitive landscape
  - *Trigger:* `/research [company]` Slack command
  - *Requires:* Web search (Brave), web browser plugin
  - *Status at launch:* Fully functional

#### `IDENTITY.md` — Role and boundaries
- Role: Sales operations assistant
- Authority levels:
  - **Autonomous:** Email categorization, research, meeting prep, pipeline summaries
  - **Draft & confirm:** Follow-up emails, CRM update suggestions, scheduling proposals
  - **Always escalate:** Sending emails to prospects, modifying deal amounts, anything customer-facing
- Never impersonate the rep in external communications without explicit approval

#### `TOOLS.md` — Integration configuration + required OpenClaw plugins
- **Email** (Gmail plugin) — Read inbox, draft replies, send with approval
- **Calendar** (Gmail/Google Calendar) — Read schedule, identify meeting prep windows
- **Slack** (Slack plugin) — Receive commands, deliver summaries, notify on urgent items
- **Web search** (Brave API) — Prospect research, company intel, competitor news
- **CRM** (Atomik CRM Adapter) — Read deals/contacts, suggest updates, pipeline data
- **Accounting** (Atomik Accounting Adapter) — Invoice status, payment tracking
- **Required OpenClaw plugins:** memory-core, slack, gmail (webhooks), workflows (scheduled tasks)
- **Optional plugins:** voice, discord

#### `USER.md` — Sales rep profile
- Quota, territory, products/services sold
- Working patterns (meeting-heavy days, prospecting blocks, admin windows)
- Communication preferences (Slack for quick updates, email for detailed prep)
- Priority rules (active deals first, pipeline review cadence, QBR schedule)
- Team context (manager, SDRs, SEs they work with)
- Email triage rules specific to sales (prospect domains = high priority)
- CRM credentials and configuration
- Timezone and working hours (required fields)

#### `README.md` — Onboarding guide
- "Your AI sales assistant is ready" welcome
- 5-minute customization checklist
- Which agent modes work now vs. coming soon (with expected dates)
- Common tweaks (connect your CRM, adjust triage rules, set meeting prep timing)
- What to expect in week 1 vs. month 1

### Template Deliverables

```
workspace-template/sales-rep/
├── README.md          # Onboarding guide
├── AGENTS.md          # 5 sales behavioral modes
├── SOUL.md            # Sales-tuned personality
├── IDENTITY.md        # Sales assistant role & boundaries
├── TOOLS.md           # Integration config + OpenClaw plugin setup
└── USER.md            # Sales rep profile template
```

### How It Creates Value

| Grunt Work | Hours/Week | How Atomik Handles It | Available At |
|-----------|-----------|----------------------|-------------|
| Email triage & response | 5-8 hrs | Inbox Triage + Follow-Up Drafter | Launch |
| Meeting prep & research | 3-4 hrs | Meeting Prep + Prospect Research | Launch |
| Prospect research | 2-3 hrs | Prospect Research (on-demand) | Launch |
| CRM data entry | 3-5 hrs | Pipeline Assistant (suggests updates) | After CRM integration |
| Pipeline reporting | 2-3 hrs | Pipeline Assistant (weekly summaries) | After CRM integration |
| **Total recovered** | **15-23 hrs** | **~$1,500-2,300/week at $100/hr** | Phased |

**At launch (no CRM):** 10-15 hrs/week recovered (~$1,000-1,500/week value)
**After CRM integration:** 15-23 hrs/week recovered (~$1,500-2,300/week value)

---

## Track 2: CRM & Accounting Integration (THE GLUE)

**Why this matters:** Without CRM integration, the sales rep template delivers ~60% of its value. Pipeline Assistant and Meeting Prep are hollow without deal data. This is the difference between "nice email triage tool" and "indispensable sales assistant."

### Integration Architecture

We build a **universal adapter pattern** — a clean abstraction layer that lets the same workspace template work with different CRM and accounting systems. The adapter translates between Atomik's data model and each vendor's API.

```
┌─────────────────────────────────────────────┐
│           Atomik Integration Layer          │
│                                             │
│  ┌─────────────────────────────────────┐    │
│  │    Unified Data Model               │    │
│  │    Deal, Contact, Activity, Invoice │    │
│  └───────────┬─────────────────────────┘    │
│              │                              │
│  ┌───────────┴─────────────────────────┐    │
│  │    Adapter Interface                │    │
│  │    connect(), sync(), read(),       │    │
│  │    write(), search(), webhook()     │    │
│  └───┬───────────┬────────────┬────────┘    │
│      │           │            │             │
│  ┌───┴───┐  ┌───┴────┐  ┌───┴─────┐       │
│  │Salesf.│  │HubSpot │  │ Future  │       │
│  │Adapter│  │Adapter │  │ CRMs   │       │
│  └───────┘  └────────┘  └─────────┘       │
│                                             │
│  ┌───────────┬────────────┬────────────┐    │
│  │QuickBooks│  │  Xero    │  │ Future  │    │
│  │Adapter   │  │  Adapter │  │ Acctg  │    │
│  └───────────┘  └──────────┘  └────────┘    │
└─────────────────────────────────────────────┘
```

### CRM Integration (Phase 1: Read-Only)

**Start with:** HubSpot (free CRM tier, easier OAuth, better docs for startups)
**Then add:** Salesforce (enterprise customers)

**Phase 1 — Read-only (launch):**
- Authenticate via OAuth 2.0
- Read deals/opportunities (stage, amount, close date, owner)
- Read contacts (name, email, company, last activity)
- Read activities (emails, calls, meetings logged)
- Search across objects
- Webhook for deal stage changes

**Phase 2 — Read-write (after validation):**
- Create/update deal stages based on email activity
- Log activities (calls, emails) automatically
- Update contact records with research findings
- Create tasks and follow-ups

### Accounting Integration

**Start with:** QuickBooks Online (dominant US SMB market share)
**Then add:** Xero (international customers)

**Capabilities:**
- Read invoice status (sent, viewed, paid, overdue)
- Read customer payment history
- Surface overdue invoices in pipeline context ("Deal with Acme — note: $5K invoice 45 days overdue")
- Generate billing reports

**Not in scope (Phase 1):** Creating invoices, processing payments (manual for now)

### Adapter Interface

```
atomik-cli/src/lib/integrations/
├── adapter.js            # Base adapter interface
├── unified-model.js      # Deal, Contact, Activity, Invoice types
├── crm/
│   ├── hubspot.js        # HubSpot adapter (Phase 1)
│   └── salesforce.js     # Salesforce adapter (Phase 2)
├── accounting/
│   ├── quickbooks.js     # QuickBooks adapter (Phase 1)
│   └── xero.js           # Xero adapter (Phase 2)
└── test/
    ├── hubspot.test.js
    └── quickbooks.test.js
```

### Why the Adapter Pattern

- **Customers don't switch CRMs** — if we only support Salesforce, we lose the HubSpot half of the market
- **New CRMs are a one-file addition** — just implement the adapter interface
- **Workspace templates stay generic** — AGENTS.md references "CRM" not "Salesforce"
- **Accounting integrations follow the same pattern** — reuse the architecture
- **Makes the platform easy to extend** — future integrations (Jira, Notion, etc.) follow the same adapter model

---

## Track 3: Web App (THE CONTROL PLANE)

**Why a web app:** A chatbot alone limits the user experience. Sales reps need to:
- See their pipeline at a glance (not ask the bot to summarize it)
- Review and approve bot-drafted emails (not copy-paste from Slack)
- Configure their workspace visually (not edit markdown files)
- Track what the bot has done (audit trail, not chat history)

The web app is the **frontend** where the rep sees and controls everything. The bot (OpenClaw) is the **backend** that does the actual automation. They're linked through the API layer.

### Web App Architecture

```
atomik-web/
├── package.json
├── next.config.js          # Next.js app
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx         # Dashboard
│   │   ├── pipeline/        # CRM pipeline view
│   │   ├── inbox/           # Email triage + approvals
│   │   ├── meetings/        # Meeting prep briefs
│   │   ├── drafts/          # Bot-drafted emails for review
│   │   ├── settings/        # Workspace config UI
│   │   └── activity/        # Bot activity audit log
│   ├── components/
│   │   ├── PipelineBoard.tsx
│   │   ├── EmailPreview.tsx
│   │   ├── ApprovalCard.tsx
│   │   ├── MeetingBrief.tsx
│   │   └── ActivityFeed.tsx
│   ├── lib/
│   │   ├── api.ts           # Atomik API client
│   │   ├── auth.ts          # Authentication
│   │   └── websocket.ts     # Real-time updates
│   └── types/
│       └── index.ts
├── public/
└── test/
```

### Key Views

**Dashboard** — At-a-glance morning briefing
- Today's meetings with prep status (ready / needs review)
- Urgent emails flagged by triage
- Deals needing attention (going cold, overdue follow-ups)
- Bot activity summary (actions taken, approvals pending)

**Pipeline** — Visual pipeline board (Kanban-style)
- Deals by stage, pulled from CRM
- AI annotations (deal health, suggested next action, days in stage)
- Click-to-approve CRM updates suggested by the bot

**Inbox** — Email triage view
- Categorized emails (hot / medium / batch / archive)
- One-click approve/edit/reject bot-drafted responses
- Triage rule configuration

**Drafts** — Pending bot-generated content
- Follow-up emails waiting for approval
- Meeting prep briefs to review
- CRM update suggestions

**Activity** — Audit log of everything the bot has done
- Emails triaged, research completed, drafts created
- Approvals pending and completed
- Error log (what went wrong and why)

**Settings** — Visual workspace configuration
- Edit SOUL.md settings (tone, verbosity, proactivity) via UI controls
- Manage CRM/email/calendar connections
- Configure triage rules
- User profile (working hours, priorities, team)

### Tech Stack

- **Framework:** Next.js 14+ (React, TypeScript, App Router)
- **Styling:** Tailwind CSS
- **State:** React Query (server state) + Zustand (client state)
- **Auth:** NextAuth.js (Google OAuth for sales reps)
- **Real-time:** WebSocket for live updates (new emails, bot actions)
- **Deployment:** Static export or Vercel (Phase 1), self-hosted (Phase 2)

### Web App + Bot Relationship

```
Sales Rep uses Web App            Bot (OpenClaw) runs on VM
        │                                  │
        │  1. Rep views pipeline    ←──────┤ Bot synced CRM data
        │  2. Rep sees draft email  ←──────┤ Bot drafted follow-up
        │  3. Rep clicks "Approve"  ───────→ Bot sends the email
        │  4. Rep sees confirmation ←──────┤ Bot confirms sent
        │                                  │
        │  Settings change          ───────→ Workspace files updated
        │  CRM connected            ───────→ Adapter configured
        │                                  │
        └──────── Atomik API ──────────────┘
```

The web app talks to the **Atomik API** (Express/Fastify), which in turn communicates with OpenClaw on the customer's VM. The API is the bridge between the visual interface and the automation engine.

---

## Track 4: Atomik CLI (THE PLUMBING)

**Why we still need this:** Admin tool for deploying and managing customer VMs. The CLI is for Gary (the operator), not for customers. Customers use the web app + Slack.

### CLI Structure

```
atomik-cli/
├── package.json
├── bin/atomik.js
├── src/
│   ├── commands/
│   │   ├── init.js           # Bootstrap ~/.atomik/ structure
│   │   ├── health.js         # Ping customer VMs, check services
│   │   ├── deploy.js         # Provision + deploy (port of bash script)
│   │   └── workspace.js      # Lint, sync, list templates
│   ├── lib/
│   │   ├── ssh.js            # SSH connection management (ssh2)
│   │   ├── config.js         # Customer registry (JSON files)
│   │   ├── integrations/     # CRM + accounting adapters (shared with API)
│   │   │   ├── adapter.js
│   │   │   ├── unified-model.js
│   │   │   ├── crm/
│   │   │   └── accounting/
│   │   └── workspace/
│   │       ├── lint.js       # Lint workspace files (proprietary)
│   │       └── templates.js  # Template listing + selection
│   └── utils/
│       ├── logger.js
│       └── audit.js          # Audit logging for all operations
├── templates/                # Symlink or copy from workspace-template/
└── test/
```

**Dependencies:** commander, ssh2, chalk, ora
**Storage:** JSON files at `~/.atomik/customers/<name>.json` (encrypted at rest)

### Command Details

**`atomik init`** — One-time setup
- Creates `~/.atomik/` directory structure (with 0700 permissions)
- Initializes config.json with admin settings and `schemaVersion: 1`
- Registers Gary's Phase 0 VM as first "customer"
- Generates unique SSH keypair for this customer

**`atomik health [customer|--all]`** — Are they up?
- HTTP ping to gateway port
- SSH check: disk, memory, service status, OpenClaw version
- Check OpenClaw plugin status (required plugins enabled?)
- Output: table of customers with green/red status

**`atomik deploy <customer>`** — Port of deploy-design-partner.sh
- Interactive: collect customer info, select template (default: sales-rep)
- Generate unique SSH keypair for this customer
- Provision cloud VM (DigitalOcean)
- Install Node.js + OpenClaw (pinned version) + security hardening
- Create dual-user access (service user `openclaw` + admin user `atomik-admin`)
- Enable required OpenClaw plugins (memory-core, slack, gmail, workflows)
- Configure OpenClaw channels (Slack, email)
- Apply selected workspace template
- Set up audit logging on customer VM
- Output: access instructions for customer
- All actions logged to `~/.atomik/audit.log`

**`atomik workspace <subcommand>`**
- `lint [path]` — Lint workspace files for completeness, broken references, missing placeholders (renamed from "validate" — this is our quality tool, not OpenClaw enforcement)
- `sync <customer>` — Safe sync: diff before overwrite, backup current remote workspace to `.backup/` directory, push changes, verify checksums. Requires lint to pass first
- `list-templates` — Show available industry templates

### Workspace Lint Rules (Proprietary Feature)

- All 6 files present (README, AGENTS, SOUL, IDENTITY, TOOLS, USER)
- No unfilled `[PLACEHOLDER]` tokens remaining
- Agent mode definitions have required fields (trigger, required plugins, status)
- SOUL.md has tone/verbosity/proactivity set
- USER.md has timezone and working hours
- TOOLS.md references at least one configured integration
- TOOLS.md lists required OpenClaw plugins
- IDENTITY.md has decision authority levels defined

### Safe Sync Protocol

`atomik workspace sync` follows this safety protocol:
1. Run `atomik workspace lint` on local workspace — fail if lint errors
2. SSH into customer VM, copy current workspace to `.backup/<timestamp>/`
3. Diff local workspace against remote — show changes to operator
4. Prompt for confirmation (operator must type customer name to confirm)
5. Push files via SCP
6. Compute SHA256 checksums of pushed files, compare against local
7. Log sync to `~/.atomik/audit.log` with timestamp, customer, files changed
8. Keep last 5 backups, auto-delete older ones

---

## Build Order (16 Weeks)

This is a passion project. We're building it right, not fast.

### Phase A — Foundation (Weeks 1-4)

| Track 1 (Template) | Track 4 (CLI) |
|---|---|
| Draft all 6 sales-rep workspace files | `atomik init` + config structure |
| Research real sales workflows (interview 3-5 sales reps) | `atomik health` (test against Phase 0 VM) |
| Test template on Gary's Phase 0 VM | Project scaffolding, package.json, deps |
| Iterate agent mode prompts based on testing | `atomik workspace lint` |
| Document which modes work at launch vs. coming soon | Customer JSON schema with `schemaVersion` |

**Deliverables by Week 4:**
- Sales-rep template tested on Phase 0 VM
- CLI can init, health-check, and lint workspaces
- 3-5 sales rep interviews completed (validate persona)

### Phase B — Integrations (Weeks 5-8)

| Track 2 (CRM/Accounting) | Track 4 (CLI) |
|---|---|
| Build adapter interface + unified data model | `atomik deploy` (port bash script) |
| HubSpot adapter (read-only: deals, contacts, activities) | `atomik workspace sync` (safe sync protocol) |
| QuickBooks adapter (read-only: invoices, payments) | Audit logging for all CLI operations |
| Test CRM data flowing into Meeting Prep + Pipeline modes | Per-customer SSH keypair generation |
| Test accounting data surfacing in pipeline context | Dual-user access in deploy (service + admin) |

**Deliverables by Week 8:**
- HubSpot CRM read-only integration working
- QuickBooks read-only integration working
- CLI can deploy VMs, sync workspaces safely
- Full audit trail for all operator actions

### Phase C — Web App (Weeks 9-12)

| Track 3 (Web App) | Track 2 (Integrations) |
|---|---|
| Next.js project scaffolding + auth | Salesforce adapter (read-only) |
| Dashboard view (morning briefing) | CRM write support (suggest updates) |
| Pipeline view (Kanban from CRM data) | Xero adapter (read-only) |
| Inbox triage view + approval workflow | Webhook handlers for CRM events |
| Drafts view (approve/edit bot emails) | Integration testing across adapters |
| Atomik API layer (Express/Fastify) | |

**Deliverables by Week 12:**
- Web app with dashboard, pipeline, inbox, drafts views
- API layer connecting web app to OpenClaw
- Salesforce adapter added
- CRM write support (suggest + approve pattern)

### Phase D — Polish & Design Partner Ready (Weeks 13-16)

| Track 3 (Web App) | Everything Else |
|---|---|
| Settings view (visual workspace editor) | End-to-end testing: init -> deploy -> sync |
| Activity/audit log view | Security review (all blockers complete) |
| Real-time updates (WebSocket) | Legal docs finalized (with family attorney) |
| Mobile-responsive design | Onboarding guide for design partners |
| Error handling + loading states | Demo script and walkthrough video |

**Deliverables by Week 16:**
- Complete platform: web app + bot + CRM + CLI
- Security hardened and legally ready
- Onboarding documentation polished
- Ready for first 3-5 design partners

**Gate:** Before first design partner, all security blockers (below) must pass.

---

## Security (Before First Customer)

### Expanded Security Blockers (9 items)

Based on security consultant review. All must be complete before first customer deployment.

**1. Credential isolation**
- Dual-user access on customer VMs: service user (`openclaw`) + admin user (`atomik-admin`)
- Service user owns credentials directory (0600), admin user cannot read API keys
- File permissions enforced during deploy

**2. Legal framework**
- Terms of Service, Privacy Policy, Data Processing Agreement
- Family attorney will review and finalize (drafts available)
- Customer signs DPA before VM is provisioned

**3. Encrypted backups**
- Daily encrypted backup of customer workspace + config to S3/B2
- Client-side AES-256 encryption before upload (using `age` or `gpg`)
- Backup encryption key stored separately from SSH keys
- 30-day retention, quarterly restore drill

**4. Per-customer SSH keys**
- Unique SSH keypair generated per customer VM (never shared)
- Private keys stored in `~/.atomik/customers/<name>/ssh/` with 0600 permissions
- Key rotation documented (quarterly)
- Emergency revocation playbook written

**5. Audit logging**
- atomik-cli logs ALL customer VM access to `~/.atomik/audit.log` (append-only)
- Customer VMs send auth logs to centralized location
- Log: timestamp, operator, customer, action, result
- Weekly review procedure documented

**6. Operator machine security**
- `~/.atomik/` directory permissions 0700
- Full-disk encryption on operator machine (LUKS/FileVault)
- Automatic screen lock (5 min timeout)
- Customer JSON files reference encrypted SSH key paths, not plaintext secrets

**7. Safe workspace sync**
- Pre-sync lint required (cannot sync invalid workspace)
- Confirmation prompt shows customer name + file diff
- Remote backup before overwrite (`.backup/<timestamp>/`)
- Post-sync checksum verification
- Keep last 5 backups

**8. Incident response plan**
- Written runbook for: customer reports suspicious activity, SSH key compromised, VM breach, data deletion request
- Customer breach notification template ready
- VM isolation procedure (firewall lockdown without destroying evidence)
- Data deletion checklist (workspace, backups, logs, customer JSON)

**9. OpenClaw version pinning**
- Deploy script pins specific OpenClaw version (not `@latest`)
- Customer JSON records `openclawVersion` field
- Upgrade procedure documented (test on Phase 0 VM first, then roll out)

### Legal Framework (Simplified)

**Resources available:**
- Existing draft ToS, Privacy Policy, DPA templates
- Family attorney available for review and finalization
- Template generators (Termly, iubenda) for baseline docs

**Required before first customer:**
- [ ] Terms of Service (finalized + published)
- [ ] Privacy Policy (CCPA-compliant minimum)
- [ ] Data Processing Agreement (customer signs before deployment)
- [ ] Design partner pilot agreement (what they get, what we expect, exit terms)
- [ ] Entity formation (LLC) if not already done
- [ ] Cyber liability insurance quote obtained

**Timeline:** Start legal work during Phase A, finalize during Phase D. Family attorney reviews in parallel with development.

---

## Customer JSON Schema

```json
{
  "schemaVersion": 1,
  "name": "acmecorp",
  "displayName": "Acme Corporation",
  "contact": {
    "name": "John Smith",
    "email": "john@acme.com",
    "role": "Account Executive"
  },
  "deployment": {
    "provider": "digitalocean",
    "ip": "203.0.113.42",
    "sshKeyFingerprint": "SHA256:abc123...",
    "sshKeyPath": "~/.atomik/customers/acmecorp/ssh/id_ed25519",
    "deployedAt": "2026-02-15T10:30:00Z",
    "openclawVersion": "2026.2.6-3"
  },
  "workspace": {
    "template": "sales-rep",
    "lastSyncedAt": "2026-02-15T12:00:00Z",
    "workspacePath": "/home/openclaw/.openclaw/workspace"
  },
  "integrations": {
    "crm": {
      "provider": "hubspot",
      "status": "connected",
      "lastSyncedAt": "2026-02-15T14:00:00Z"
    },
    "accounting": {
      "provider": "quickbooks",
      "status": "pending",
      "lastSyncedAt": null
    }
  },
  "billing": {
    "plan": "design-partner",
    "monthlyRate": 500,
    "pilotStartDate": "2026-02-15",
    "pilotEndDate": "2026-04-12",
    "status": "pilot"
  },
  "dataRetention": {
    "workspaceBackups": "2 years after termination",
    "billingRecords": "7 years (tax compliance)",
    "customerPII": "30 days after termination"
  },
  "status": "active"
}
```

---

## What NOT to Build (Phase 1)

- No database (JSON files until 10+ customers)
- No Stripe integration (manual invoicing for 5 customers, use Wave/FreshBooks free tier for tracking)
- No CI/CD pipeline (manual deploys acceptable)
- No self-serve signup (white-glove onboarding for design partners)
- No marketing website yet (Carrd/Notion page for outreach)
- No CRM write access at launch (read-only first, write after validation)
- No mobile app (web app is mobile-responsive)
- No template marketplace (single sales-rep template first)

---

## Wrapper Boundary Rules

**Our code (atomik-cli + web app + templates + adapters):**
Industry templates, workspace lint, multi-customer management, deployment automation, CRM/accounting adapters, web dashboard, approval workflows, audit logging.

**OpenClaw (upstream):**
AI gateway, plugin system, agent runtime, single-instance features, Slack/email/Discord channels, memory system.

**Contribute upstream:**
Security hardening patterns, bug fixes, generic plugin improvements.

**Keep proprietary:**
Industry templates, lint rules, CRM adapters, accounting adapters, web app, analytics, compliance toolkit, onboarding flows, approval workflows.

---

## Verification

### Phase A verification (Week 4):
1. Apply sales-rep template to Gary's Phase 0 VM
2. Send test emails -> Inbox Triage mode categorizes correctly
3. Create meeting -> Meeting Prep mode generates brief (web research only)
4. Test follow-up drafting via `/followup` Slack command
5. Test prospect research via `/research` Slack command
6. `atomik init` creates `~/.atomik/` with config.json (schemaVersion: 1)
7. `atomik health` successfully pings Phase 0 VM (green status)
8. `atomik workspace lint` passes on sales-rep template, fails on incomplete template

### Phase B verification (Week 8):
1. HubSpot OAuth flow completes, deal data syncs
2. Meeting Prep mode includes CRM deal context in prep brief
3. Pipeline Assistant generates summary with real CRM data
4. QuickBooks connection shows invoice status in pipeline context
5. `atomik deploy testcustomer` provisions VM with dual-user access
6. `atomik workspace sync` follows safe sync protocol (backup + diff + confirm)
7. Audit log records all operations

### Phase C verification (Week 12):
1. Web app dashboard shows morning briefing with real data
2. Pipeline Kanban view displays deals from HubSpot
3. Inbox view shows triaged emails with approve/reject for drafts
4. Drafts view lets user edit and approve bot-written emails
5. API layer successfully connects web app to OpenClaw on VM

### Phase D verification (Week 16 — design partner ready):
1. End-to-end: `atomik deploy` -> customer accesses web app -> bot triages email -> rep approves draft -> email sends
2. `atomik health --all` shows all VMs healthy
3. CRM data flows bidirectionally (read at launch, write with approval)
4. All 9 security blockers pass review
5. Legal docs signed, DPA executed
6. Onboarding guide tested with a non-technical user

---

## Files to Create/Modify

**New (Template):**
- `workspace-template/sales-rep/` — 6 files (README, AGENTS, SOUL, IDENTITY, TOOLS, USER)

**New (CLI + Integrations):**
- `atomik-cli/` — Node.js project (package.json, bin/, src/, test/)
- `atomik-cli/src/lib/integrations/` — CRM and accounting adapters

**New (Web App):**
- `atomik-web/` — Next.js project (package.json, src/, public/, test/)

**New (API):**
- `atomik-api/` — Express/Fastify API layer (or co-located in atomik-web as API routes)

**Modify:**
- `customize-workspace.sh` — Add `--template sales-rep` flag to select industry template
- `workspace-template/` — Rename existing files to `workspace-template/default/`, add `sales-rep` alongside

**Reference (read-only):**
- `deploy-design-partner.sh` — Port logic to `atomik deploy` command
- `workspace-template/default/*.md` — Base template structure to extend

---

## Evolution Path

```
Phase 1 (Now)              Phase 2 (Q3)             Phase 3 (Q4)
─────────────              ────────────             ────────────
1 template (sales-rep)     3-4 templates            Template marketplace
Web app + bot              Enhanced web app          Self-serve platform
CLI on admin laptop        API on admin server       Multi-tenant API
JSON customer files        SQLite                    PostgreSQL
HubSpot + QuickBooks       + Salesforce + Xero       Deep CRM sync
Read-only CRM              Read-write CRM            Bidirectional sync
3-5 design partners        20+ customers             100+ customers
Manual onboarding          Semi-automated            Self-serve signup
Next.js (Vercel)           Self-hosted               Kubernetes
```

---

## Consultant Review Notes (v3 Changes Log)

Changes incorporated from 6-consultant review of v2:

1. **Technical Architect:** Added `schemaVersion` to JSON schema, abstracted workspace path into config, added safe sync protocol with diff+backup+rollback, clarified which agent modes are functional at launch vs. depend on CRM
2. **SaaS Business Consultant:** Corrected ROI to $1,500-2,300/week (using $100/hr rate), added CRM integration as core track, extended timeline to 16 weeks, narrowed persona to full-cycle B2B AEs
3. **Security Consultant:** Expanded from 3 to 9 security blockers (added SSH key management, audit logging, operator machine security, safe workspace sync, incident response, OpenClaw version pinning)
4. **OpenClaw Ecosystem Expert:** Reframed agents as "behavioral modes" (prompt patterns, not processes), documented triggers and required OpenClaw plugins per mode, renamed "validate" to "lint", added plugin setup to deploy command
5. **Financial Advisor:** Corrected ROI math, added accounting integration track, noted need to track API costs per customer from day one
6. **Legal/Compliance Consultant:** Updated legal section (family attorney available, drafts exist), added data retention policy to JSON schema, added entity formation and cyber insurance to checklist
7. **Founder additions:** Added web app as Track 3 (control plane), added CRM/accounting as Track 2 (integration layer), extended timeline to 16 weeks (passion project, build it right)
