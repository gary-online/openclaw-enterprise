# Atomik Bot — Wrapper Architecture Plan (v2)

## Context

**The mission:** Eliminate office grunt work for high-earning professionals. Sales reps spend 70% of their time on non-selling activities — CRM updates, follow-up emails, meeting prep, pipeline reports, scheduling. That's ~$595-1,785/week in lost selling time. Atomik Bot gives them an AI assistant that handles the admin so they can close.

**The gap today:** We have OpenClaw running on a KVM VM with Slack, Gmail, and Discord integrations working. The workspace template system (6 markdown files) defines AI behavior. But there's zero proprietary application code, no industry-specific templates, and no way to deploy/manage multiple customers without SSH-ing into VMs manually.

**This plan:** Two parallel tracks — build the product (sales rep template) and the plumbing (CLI essentials) at the same time.

---

## Track 1: Sales Rep Workspace Template (THE PRODUCT)

**Why this is Track 1:** This is what customers pay for. The template is what turns a generic AI gateway into "your sales assistant that knows your pipeline, your tone, and your workflow."

**Target persona:** Individual contributor sales reps / Account Executives earning $100-300K+ OTE, spending 70% of their time on admin instead of selling.

**Market data:**
- Sales reps spend only 28-30% of their time actually selling (Salesforce/Gartner)
- CRM automation reduces admin tasks by up to 80%
- Sales teams save 4-6 hours/week by eliminating manual data entry
- $500/month ROI pays for itself if the rep closes 1 extra deal per quarter

### What the Template Includes

Six workspace files customized for sales workflows:

#### `SOUL.md` — Sales assistant personality
- **Tone:** Direct, results-oriented, respects the rep's time
- **Proactivity:** High — surface follow-up opportunities, flag stale deals, prep for upcoming meetings automatically
- **Verbosity:** Concise — bullet points over paragraphs, action items over analysis
- **Values:** Pipeline accuracy, customer responsiveness, time protection

#### `AGENTS.md` — Sales-specific agents
- **InboxTriageAgent** — Categorize emails: prospect replies (hot), internal (batch), newsletters (archive). Flag anything from open deals as urgent
- **MeetingPrepAgent** — Before each call: pull deal history, research prospect's company (news, earnings, LinkedIn), generate talking points and objection handlers
- **FollowUpDrafterAgent** — After calls/meetings: draft follow-up email based on meeting notes, next steps, timeline commitments
- **PipelineAssistantAgent** — Suggest CRM updates based on email/calendar activity, flag deals going cold, generate weekly pipeline summary
- **ProspectResearchAgent** — On demand: company profile, key contacts, tech stack, recent news, competitive landscape

#### `IDENTITY.md` — Role and boundaries
- Role: Sales operations assistant
- Authority levels:
  - **Autonomous:** Email categorization, research, meeting prep, pipeline summaries
  - **Draft & confirm:** Follow-up emails, CRM update suggestions, scheduling proposals
  - **Always escalate:** Sending emails to prospects, modifying deal amounts, anything customer-facing
- Never impersonate the rep in external communications without explicit approval

#### `TOOLS.md` — Integration configuration
- **Email** (Gmail) — Read inbox, draft replies, send with approval
- **Calendar** — Read schedule, identify meeting prep windows
- **Slack** — Receive requests, deliver summaries, notify on urgent items
- **Web search** (Brave) — Prospect research, company intel, competitor news
- **CRM** (Salesforce/HubSpot) — Planned integration reference

#### `USER.md` — Sales rep profile
- Quota, territory, products/services sold
- Working patterns (meeting-heavy days, prospecting blocks, admin windows)
- Communication preferences (Slack for quick updates, email for detailed prep)
- Priority rules (active deals first, pipeline review cadence, QBR schedule)
- Team context (manager, SDRs, SEs they work with)
- Email triage rules specific to sales (prospect domains = high priority)

#### `README.md` — Onboarding guide
- "Your AI sales assistant is ready" welcome
- 5-minute customization checklist
- Common tweaks (add your CRM, adjust triage rules, set meeting prep timing)
- What to expect in week 1 vs. month 1

### Template Deliverables

```
workspace-template/sales-rep/
├── README.md          # Onboarding guide
├── AGENTS.md          # 5 sales-specific agents
├── SOUL.md            # Sales-tuned personality
├── IDENTITY.md        # Sales assistant role & boundaries
├── TOOLS.md           # Integration config for sales stack
└── USER.md            # Sales rep profile template
```

### How It Creates Value

| Grunt Work | Hours/Week | How Atomik Handles It |
|-----------|-----------|----------------------|
| Email triage & response | 5-8 hrs | InboxTriageAgent categorizes, FollowUpDrafter writes |
| CRM data entry | 3-5 hrs | PipelineAssistant suggests updates from activity |
| Meeting prep & research | 3-4 hrs | MeetingPrepAgent pulls intel before each call |
| Pipeline reporting | 2-3 hrs | PipelineAssistant generates weekly summaries |
| Prospect research | 2-3 hrs | ProspectResearchAgent on-demand deep dives |
| **Total recovered** | **15-23 hrs** | **~$375-575/week in selling time recovered** |

---

## Track 2: Atomik CLI (THE PLUMBING)

**Why we still need this:** Can't deploy the sales rep template to customers without tooling. But we build only what's needed to get the first 3-5 design partners live.

### Minimal CLI (4 Commands)

```
atomik-cli/
├── package.json
├── bin/atomik.js
├── src/
│   ├── commands/
│   │   ├── init.js           # Bootstrap ~/.atomik/ structure
│   │   ├── health.js         # Ping customer VMs, check services
│   │   ├── deploy.js         # Provision + deploy (port of bash script)
│   │   └── workspace.js      # Validate, sync, list templates
│   ├── lib/
│   │   ├── ssh.js            # SSH connection management (ssh2)
│   │   ├── config.js         # Customer registry (JSON files)
│   │   └── workspace/
│   │       ├── validate.js   # Lint workspace files (proprietary)
│   │       └── templates.js  # Template listing + selection
│   └── utils/
│       └── logger.js
├── templates/                # Symlink or copy from workspace-template/
└── test/
```

**Dependencies:** commander, ssh2, chalk, ora
**Storage:** JSON files at `~/.atomik/customers/<name>.json`

### Command Details

**`atomik init`** — One-time setup
- Creates `~/.atomik/` directory structure
- Initializes config.json with admin settings
- Registers Gary's Phase 0 VM as first "customer"

**`atomik health [customer|--all]`** — Are they up?
- HTTP ping to gateway port
- SSH check: disk, memory, service status, OpenClaw version
- Output: table of customers with green/red status

**`atomik deploy <customer>`** — Port of deploy-design-partner.sh
- Interactive: collect customer info, select template (default: sales-rep)
- Provision cloud VM (DigitalOcean)
- Install Node.js + OpenClaw + security hardening
- Apply selected workspace template
- Output: access instructions for customer

**`atomik workspace <subcommand>`**
- `validate [path]` — Lint workspace files for completeness, broken references, missing placeholders
- `sync <customer>` — Push workspace changes to customer VM via SSH
- `list-templates` — Show available industry templates

### Workspace Validation (Proprietary Feature)

This is where CLI and template intersect — validation rules that ensure quality:
- All 6 files present (README, AGENTS, SOUL, IDENTITY, TOOLS, USER)
- No unfilled `[PLACEHOLDER]` tokens remaining
- Agent definitions have required fields (role, tools, activation)
- SOUL.md has tone/verbosity/proactivity set
- USER.md has timezone and working hours
- TOOLS.md references at least one configured integration
- IDENTITY.md has decision authority levels defined

---

## Build Order (6 Weeks)

### Week 1-2: Foundation + Template Draft
| Track 1 (Template) | Track 2 (CLI) |
|---|---|
| Draft all 6 sales-rep workspace files | `atomik init` + config structure |
| Research real sales workflows for accuracy | `atomik health` (test against Phase 0 VM) |
| Test template on Gary's own Phase 0 VM | Project scaffolding, package.json, deps |

### Week 3-4: Refine + Deploy
| Track 1 (Template) | Track 2 (CLI) |
|---|---|
| Iterate template based on Phase 0 testing | `atomik deploy` (port bash script) |
| Tune agent prompts for quality | `atomik workspace validate` |
| Add email triage rules that actually work | `atomik workspace sync` |

### Week 5-6: Design Partner Ready
| Track 1 (Template) | Track 2 (CLI) |
|---|---|
| Polish onboarding README | End-to-end test: init → deploy → sync |
| Document customization guide | Customer JSON schema + registry |
| Prep demo script for outreach | Workspace list-templates |

**Gate:** Before first design partner, complete security blockers (below).

---

## Security Blockers (Before First Customer)

1. **Credential isolation** — Operator (Gary) should not be able to read customer API keys. Implement dual-user access on customer VMs (service user vs. admin user)
2. **Legal framework** — Terms of Service, Privacy Policy, Data Processing Agreement. Can use template generators (Termly, iubenda) and have legal-compliance-consultant review
3. **Encrypted backups** — Daily encrypted backup of customer workspace + config to S3/B2

**Timeline:** 2-3 weeks in parallel with development.

---

## What NOT to Build

- No web dashboard (Phase 2)
- No database (JSON files until 10+ customers)
- No Stripe integration (manual invoicing for 5 customers)
- No CI/CD pipeline
- No self-serve signup
- No CRM API integration yet (manual CRM workflow in template, API integration in Phase 2)
- No marketing website yet (Carrd/Notion page for outreach)

---

## Customer JSON Schema

```json
{
  "name": "acmecorp",
  "displayName": "Acme Corporation",
  "contact": { "name": "John Smith", "email": "john@acme.com", "role": "Account Executive" },
  "deployment": {
    "provider": "digitalocean",
    "ip": "203.0.113.42",
    "sshKeyPath": "~/.ssh/atomik-deploy-key",
    "deployedAt": "2026-02-15T10:30:00Z",
    "openclawVersion": "2026.2.6-3"
  },
  "workspace": {
    "template": "sales-rep",
    "lastSyncedAt": "2026-02-15T12:00:00Z"
  },
  "billing": {
    "plan": "design-partner",
    "monthlyRate": 500,
    "pilotStartDate": "2026-02-15",
    "pilotEndDate": "2026-04-12",
    "status": "pilot"
  },
  "status": "active"
}
```

---

## Wrapper Boundary Rules

**Our code (atomik-cli + templates):** Industry templates, workspace validation, multi-customer management, deployment automation.
**OpenClaw (upstream):** AI gateway, plugin system, agent runtime, single-instance features.
**Contribute upstream:** Security hardening patterns, bug fixes, generic plugin improvements.
**Keep proprietary:** Industry templates, validation rules, analytics, compliance toolkit, onboarding flows.

---

## Verification

### Template verification (Week 2):
1. Apply sales-rep template to Gary's Phase 0 VM
2. Send test emails → InboxTriageAgent categorizes correctly
3. Add calendar event → MeetingPrepAgent generates prep brief
4. Ask for pipeline summary → PipelineAssistant produces report
5. Test follow-up drafting after a "meeting"

### CLI verification (Week 4):
1. `atomik init` creates `~/.atomik/` with config.json
2. `atomik health` successfully pings Phase 0 VM (green status)
3. `atomik workspace validate` passes on sales-rep template, fails on incomplete template
4. `atomik workspace list-templates` shows "sales-rep" template

### End-to-end verification (Week 6):
1. `atomik deploy testcustomer` provisions a new VM and applies sales-rep template
2. `atomik health --all` shows both Gary's VM and test VM as healthy
3. Edit template → `atomik workspace sync testcustomer` → changes appear on VM
4. Customer can interact with sales-tuned Atomik via Slack/email

---

## Files to Create/Modify

**New (Template):**
- `workspace-template/sales-rep/` — 6 files (README, AGENTS, SOUL, IDENTITY, TOOLS, USER)

**New (CLI):**
- `atomik-cli/` — Node.js project (package.json, bin/, src/, test/)

**Modify:**
- `customize-workspace.sh` — Add `--template sales-rep` flag to select industry template
- `workspace-template/` — Keep existing `default` template, add `sales-rep` alongside it

**Reference (read-only):**
- `deploy-design-partner.sh` — Port logic to `atomik deploy` command
- `workspace-template/*.md` — Base template structure to extend
- Gary's Phase 0 workspace files (SOUL.md, AGENTS.md, etc.) — Real-world reference

---

## Evolution Path

```
Now (Phase 1)              Q3 (Phase 2)             Q4 (Phase 3)
1 template (sales-rep)     3-4 templates            Template marketplace
CLI on admin laptop        API on admin server      Self-serve platform
JSON customer files        SQLite                   PostgreSQL
Manual CRM workflow        CRM API integration      Deep CRM sync
3-5 design partners        20+ customers            100+ customers
```
