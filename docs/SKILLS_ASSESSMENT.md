# Atomik Bot — Skills Assessment

> Generated: 2026-02-11 | Phase 0 planning document

## 1. Skills Already Installed (Workspace)

Six skills are installed at `~/.openclaw/workspace/skills/`:

| Skill | What It Does | Relevance to Atomik Bot |
|-------|-------------|------------------------|
| **coordinate-meeting** | Group scheduling polls (Doodle alternative) | ⬜ Low — could schedule surgery/delivery windows later |
| **openclaw-doctor-pro** | OpenClaw diagnostics & error fixing | ✅ High — essential for maintaining the platform |
| **playwright-scraper-skill** | Web scraping with anti-bot | ⬜ Low — could scrape tracking pages as fallback |
| **task-runner** | Persistent task/project tracking | ✅ Medium — useful for Gary's ops workflow |
| **tavily-search-pro** | AI-powered web search (5 modes) | ⬜ Low |
| **windows-remote** | SSH into Windows machines | ⬜ Not needed |

**Bottom line:** None of our installed skills directly address the Atomik Bot pipeline (Freshdesk, Epicor, FedEx, Twilio). We're starting from scratch on the core integrations.

## 2. Bundled Skills Available (System)

52 skills ship with OpenClaw at `/usr/lib/node_modules/openclaw/skills/`. Relevant ones:

| Skill | Relevance |
|-------|-----------|
| **wacli** | 🔴 Critical — WhatsApp CLI for sending messages. This IS our chat delivery channel for rep notifications. |
| **clawhub** | ✅ High — install/update skills from ClawHub registry |
| **slack** / **discord** | ✅ Medium — internal team notifications |
| **github** | ✅ Medium — repo management for the product build |
| **trello** | ⬜ Low — we're using task-runner + Google Sheets instead |
| **himalaya** | ✅ Medium — IMAP/SMTP email (backup notification channel) |
| **skill-creator** | ✅ High — we'll use this to scaffold our custom skills |
| **healthcheck** | ✅ High — security hardening for production |
| **coding-agent** | ✅ High — spawn Codex/Claude for building the skills |
| **mcporter** | ✅ High — configure and call MCP servers directly; could wrap Freshdesk/Epicor/FedEx APIs as MCP tools |
| **tmux** | ✅ Medium — manage long-running processes |
| **sag** | ⬜ Nice-to-have — voice TTS for notifications |

**Key discovery: `wacli`** — WhatsApp CLI is already bundled. This means the chat → agent inbound channel may already be partially solved. Need to investigate if it supports webhook-style inbound message handling or just outbound.

**Key discovery: `mcporter`** — Can configure and call arbitrary MCP servers. This could be the fastest path: wrap Freshdesk/Epicor/FedEx as MCP servers and use mcporter to connect them, rather than building full custom skills.

## 3. Community Skills (ClawHub)

ClawHub hosts **5,705 skills** (2,999 curated in the awesome-openclaw-skills list). Categories relevant to Atomik Bot:

| Category | Count | What to Look For |
|----------|-------|-----------------|
| Marketing & Sales | 145 | CRM integrations, lead management, sales automation |
| Communication | 133 | SMS/WhatsApp/messaging tools |
| Shopping & E-commerce | 51 | Order management, shipping, inventory |
| Productivity & Tasks | 134 | Workflow orchestration, task pipelines |
| Self-Hosted & Automation | 25 | Webhook handlers, API bridges |

### Potentially Useful Community Skills to Investigate

- **Freshdesk/Zendesk skills** — Search ClawHub for helpdesk integrations. Even a Zendesk skill could serve as a template for Freshdesk (similar REST API patterns).
- **Twilio skills** — Likely exist for SMS; check if any handle WhatsApp Business API.
- **Shipping/tracking skills** — Any FedEx/UPS/USPS tracking integrations.
- **ERP skills** — Unlikely to find Epicor-specific, but SAP/NetSuite patterns could inform architecture.

### ⚠️ Security Warning

Recent reports (Feb 2026) found **341+ malicious skills** on ClawHub. Before installing ANY community skill:
1. Check VirusTotal scan on the ClawHub page
2. Review source code manually
3. Use coding-agent to audit for data exfiltration patterns
4. Prefer building our own for anything touching customer data or API keys

## 4. Skills We Need to BUILD

### 4.1 freshdesk-skill
**Purpose:** Create/read/update Freshdesk tickets via REST API v2

| Attribute | Detail |
|-----------|--------|
| **API** | `https://{domain}.freshdesk.com/api/v2/` |
| **Auth** | API key (base64 `{key}:X`) |
| **Core operations** | Create ticket, update ticket, list tickets, add note, get ticket by ID, search tickets, manage contacts |
| **Custom fields** | Rep name, surgeon, product SKU, ship date, surgery date, tracking number |
| **Complexity** | 🟢 Low-Medium |
| **Estimated effort** | 2-3 days |
| **Why:** | Freshdesk API is well-documented REST. Straightforward CRUD. The main work is mapping our order schema to custom ticket fields. |

### 4.2 epicor-skill
**Purpose:** CRUD on Epicor/Kinetic — sales orders, customers, inventory, pricing

| Attribute | Detail |
|-----------|--------|
| **API** | `https://{server}/api/v2/odata/{company}/` |
| **Auth** | Basic auth or OAuth2 (deployment-dependent) |
| **Core operations** | Create sales order, get order status, check inventory (part availability), get pricing, lookup customer, list shipments |
| **Key services** | `Erp.BO.SalesOrderSvc`, `Erp.BO.PartSvc`, `Erp.BO.InvTransferSvc`, `Erp.BO.CustShipSvc` |
| **Complexity** | 🔴 High |
| **Estimated effort** | 1-2 weeks |
| **Why hard:** | Epicor's OData API is sprawling and poorly documented publicly. Auth varies by deployment. Need Gary's admin access to Shukla's Kinetic instance to discover actual endpoints, BAQ names, and field mappings. Will require iterative discovery. |

### 4.3 fedex-skill
**Purpose:** Generate shipping labels, track packages via FedEx REST API

| Attribute | Detail |
|-----------|--------|
| **API** | `https://apis.fedex.com/` (prod) / `https://apis-sandbox.fedex.com/` |
| **Auth** | OAuth2 client credentials (`client_id` + `client_secret`) |
| **Core operations** | Create shipment (label), track by number, validate address, get rates, cancel shipment |
| **Complexity** | 🟡 Medium |
| **Estimated effort** | 3-5 days |
| **Why:** | FedEx's new REST API is modern and well-documented. OAuth2 flow is standard. Main complexity is the shipment payload (sender/recipient addresses, package details, service types). Address validation is a nice safety net. |

### 4.4 order-pipeline-skill
**Purpose:** Orchestrate the full flow: chat → ticket → order → label → notify

| Attribute | Detail |
|-----------|--------|
| **Dependencies** | freshdesk-skill, epicor-skill, fedex-skill, wacli (bundled) |
| **Core operations** | Parse inbound order request, create Freshdesk ticket, create Epicor sales order, generate FedEx label, send WhatsApp confirmation, update ticket with tracking, handle status inquiries |
| **State machine** | `received → validated → ordered → shipped → delivered` |
| **Complexity** | 🟡 Medium (after dependencies are built) |
| **Estimated effort** | 1 week |
| **Why:** | This is orchestration logic, not API plumbing. The hard part is the state machine and error handling (what happens when Epicor rejects the order? When FedEx address validation fails?). Built last because it composes all other skills. |

## 5. Build Priority

```
Priority 1: freshdesk-skill        (foundation — every order becomes a ticket)
    ↓
Priority 2: epicor-skill           (hardest — start early, iterate)
    ↓
Priority 3: fedex-skill            (shipping labels complete the loop)
    ↓
Priority 4: order-pipeline-skill   (glue — ties everything together)
```

**Rationale:**
- Freshdesk first because it's easiest and gives immediate value (Gary can stop manually creating tickets)
- Epicor second because it's the hardest and needs the most iteration time
- FedEx third because labels are the last step before notification
- Pipeline last because it depends on all three

**Parallel track:** While building skills 1-3, also:
- Configure `wacli` for Shukla's WhatsApp Business
- Set up Twilio for SMS fallback
- Get API credentials for all three services

## 6. Complexity Summary

| Skill | Complexity | Effort | Risk |
|-------|-----------|--------|------|
| freshdesk-skill | 🟢 Low-Medium | 2-3 days | Low — clean REST API |
| epicor-skill | 🔴 High | 1-2 weeks | High — underdocumented, auth complexity, field discovery |
| fedex-skill | 🟡 Medium | 3-5 days | Low — modern REST, good sandbox |
| order-pipeline-skill | 🟡 Medium | 1 week | Medium — state management, error handling |
| **Total** | | **~4 weeks** | |

## 7. Architecture Decision: Skills vs MCP Servers

Two approaches for the custom integrations:

### Option A: Pure Skills (SKILL.md + shell scripts)
- Pros: Simple, self-contained, follows OpenClaw conventions
- Cons: Shell scripts for REST APIs can get messy, error handling is clunky

### Option B: MCP Servers + Skills (recommended)
- Build each integration as a lightweight **MCP server** (Node.js or Python)
- Use `mcporter` (bundled) to configure and connect them
- Write a thin **SKILL.md** wrapper for agent instructions
- Pros: Proper HTTP client libraries, structured error handling, testable, reusable outside OpenClaw
- Cons: Slightly more setup, need to run MCP server processes

**Recommendation:** Option B. MCP servers give us proper REST client code, structured JSON responses, and the skills become reusable as standalone tools. The `mcporter` skill already handles the plumbing.

## 8. Next Steps

1. [ ] Get Freshdesk API key from Shukla admin portal
2. [ ] Get Epicor/Kinetic API credentials + instance URL
3. [ ] Create FedEx developer account + get sandbox credentials
4. [ ] Set up Twilio account for WhatsApp Business
5. [ ] Scaffold `freshdesk-skill` using `skill-creator`
6. [ ] Test `wacli` with Gary's WhatsApp to understand inbound capabilities
7. [ ] Investigate ClawHub for any Twilio/WhatsApp skills worth auditing (not installing blindly)
