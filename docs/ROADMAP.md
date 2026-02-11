# ROADMAP.md — Atomik Bot

> **Mobile-first AI operations layer for field sales teams.**
>
> Last updated: 2026-02-11
> Replaces: old ROADMAP.md, WRAPPER_ARCHITECTURE_PLAN.md, relevant parts of STRATEGY.md

---

## Executive Summary

Field sales reps in medical devices, industrial equipment, and construction live in their cars. They're between hospitals, job sites, and client meetings all day. They don't have time to log into clunky dashboards, fill out forms, or chase down operations staff for shipping labels.

**Atomik Bot** is a chat-and-voice AI layer that sits on top of existing business systems (CRM, helpdesk, shipping, ERP) and lets field reps do their admin work through natural conversation — text a request, get a shipping label back. No app to download. No dashboard to learn.

On the operations side, Atomik automates the manual glue work: reading emails, creating tickets, entering orders into ERP, generating shipping labels, and tracking inventory. The ops coordinator becomes a supervisor instead of a bottleneck.

### Why This Wins

- **For reps:** Submit orders, track shipments, request quotes — all via text/voice from the field
- **For ops:** Eliminate manual re-keying across 4+ systems. Process requests in seconds, not hours
- **For the business:** Real-time visibility into field inventory and order pipeline
- **Moat:** Integration depth + AI orchestration is hard to replicate. Chat UX has zero learning curve.

### Design Partner #1: Shukla Medical

Shukla Medical is a fast-growing orthopedic surgical extraction device company with hundreds of field reps across every US state. They sell and rent devices at ~$5K per surgery. They can't produce enough to meet demand, and their operations bottleneck is entirely human-powered.

Current pain: Rep calls/emails Gary → Gmail → Freshdesk ticket → manual Epicor/Kinetic entry → manual FedEx label → email label back to rep. One person. Hundreds of reps. No self-serve. No inventory tracking.

Shukla is the design partner, not the only customer. The product is built with generic adapter patterns so it transfers to any company with field reps + back-office systems.

---

## Product Architecture: Three Layers

### Layer 1 — Rep Interface (Chat AI)

The rep-facing product. A conversational interface (SMS, WhatsApp, or messaging platform) where reps can:

- Request a surgical system for a case (date, hospital, system type)
- Check order/shipment status
- Request return shipping labels
- Ask questions about inventory, pricing, availability
- Submit post-surgery paperwork via photo/voice

**Key principle:** Chat IS the interface. No web app. No React dashboard. The rep never leaves their messaging app.

**Tech:** OpenClaw agent with tool-calling capabilities, connected to back-end systems via adapters.

### Layer 2 — Ops Automation (Pipeline AI)

The operations-facing product. Automates the manual pipeline that currently requires a human coordinator:

1. **Ingest:** Monitor Gmail for rep requests (or receive from Layer 1 chat)
2. **Ticket:** Create/update Freshdesk tickets automatically
3. **Order:** Enter order data into Epicor/Kinetic ERP
4. **Ship:** Generate FedEx shipping labels via API
5. **Notify:** Send tracking info back to rep via their preferred channel

**Key principle:** Human-in-the-loop by default. Ops coordinator reviews and approves until trust is established, then gradually automates.

**Tech:** OpenClaw workflows with approval gates, API adapters for each system.

### Layer 3 — Inventory Intelligence (Future)

Asset tracking for high-value field equipment:

- Which rep has which surgical system?
- Where is it geographically?
- When is it due back?
- What's the utilization rate?
- Predictive: Which systems need maintenance or are at risk of loss?

**Key principle:** Start with manual check-in/check-out via chat. Graduate to automated tracking later.

**Tech:** Database layer + chat-based check-in/out. Hardware tracking (GPS tags) is Phase 2+.

---

## Integration Architecture

### Adapter Pattern

Every external system connects through a generic adapter interface:

```
[Atomik Core] → [Adapter Interface] → [Specific Implementation]
                                        ├── FreshdeskAdapter
                                        ├── GoogleWorkspaceAdapter
                                        ├── EpicorAdapter
                                        ├── FedExAdapter
                                        └── (future: Zendesk, Salesforce, UPS, etc.)
```

Each adapter implements standard operations:
- `create(entity, data)` — Create a ticket, order, shipment, etc.
- `read(entity, id)` — Fetch status, details
- `update(entity, id, data)` — Modify existing records
- `list(entity, filters)` — Search/query
- `webhook(event)` — Handle inbound events/notifications

This means swapping Freshdesk for Zendesk, or Epicor for SAP, is an adapter change — not a rewrite.

> For infrastructure diagrams and deployment architecture, see [ARCHITECTURE.md](ARCHITECTURE.md).

### Shukla Medical Integration Map (Phase 1)

| System | Role | Integration Method | Priority |
|---|---|---|---|
| **Google Workspace** | Email monitoring, calendar, contacts | Google APIs (MCP server exists) | P0 — Week 1 |
| **Freshdesk** | Helpdesk tickets, rep communication | REST API | P0 — Month 1 |
| **Epicor/Kinetic** | ERP — orders, inventory, customers | REST API (v2) | P1 — Month 2-3 |
| **FedEx** | Shipping labels, tracking | FedEx API (REST) | P1 — Month 2-3 |
| **shuklamedical.com** | Existing rep dashboard (C# frontend) | NOT integrated — replaced by chat | N/A |
| **SMS/WhatsApp** | Rep messaging channel | Twilio or WhatsApp Business API | P0 — Month 1 |

---

## Phased Roadmap

### Phase 0 — Foundation ✅ COMPLETE

**What was built:**
- OpenClaw deployed on personal infrastructure (KVM VM, Tailscale)
- Core agent framework operational (Claude via OpenRouter/Anthropic API)
- Google Workspace MCP integration working
- Brave Search integration working
- Git-based workspace with memory system
- Security baseline (UFW, fail2ban, auditd, encrypted credentials)
- This workspace, AGENTS.md, SOUL.md, TOOLS.md, ARCHITECTURE.md

**What was validated:**
- OpenClaw is a viable platform for building AI agent products
- MCP tool-calling pattern works for multi-system orchestration
- Chat-first UX is natural and requires zero training
- Nights/weekends building pace is sustainable

---

### Phase 1 — Design Partner MVP

**Goal:** Get Atomik Bot handling real Shukla Medical workflows end-to-end, with Gary as the ops supervisor.

**Success criteria:** At least 5 reps using chat to submit requests, with 80%+ processed without manual re-keying.

**Timeline:** 4-6 months (nights/weekends pace, ~10-15 hrs/week)

#### Month 1-2: Core Pipeline

**Milestone: "Email to Ticket"**

- [ ] Gmail monitoring — detect rep requests from inbox
- [ ] Freshdesk adapter — create tickets from parsed emails
- [ ] Basic NLP — extract key fields (rep name, hospital, system type, date)
- [ ] Notification — confirm ticket creation back to rep via email
- [ ] Human review UI — Gary approves/edits before ticket is finalized

**Milestone: "Chat MVP"**

- [ ] SMS or WhatsApp channel connected (Twilio)
- [ ] Rep can text a request in natural language
- [ ] Bot extracts structured data, confirms with rep, creates ticket
- [ ] Rep can ask "what's the status of my order?" and get an answer
- [ ] Basic rep authentication (phone number → rep identity)

**Key decisions at end of Month 2:**
- Is the NLP extraction accurate enough (>80%) to save time vs manual?
- Are reps actually using chat, or do they still call?
- Is the Freshdesk API reliable enough for production use?

#### Month 3-4: ERP + Shipping

**Milestone: "Order Entry"**

- [ ] Epicor/Kinetic adapter — create/read orders via API
- [ ] Map Freshdesk ticket → Epicor order (field mapping)
- [ ] Auto-populate Epicor from ticket data with human approval gate
- [ ] Handle Epicor edge cases (duplicate customers, invalid SKUs)

**Milestone: "Shipping Labels"**

- [ ] FedEx adapter — generate shipping labels via API
- [ ] Auto-create label when order is approved
- [ ] Send label to rep via chat/email (PDF attachment or link)
- [ ] Return label generation for post-surgery returns

**Key decisions at end of Month 4:**
- Is the full pipeline (request → ticket → order → label) working end-to-end?
- How much time is Gary actually saving per request?
- Are there Epicor API limitations that block automation?

#### Month 5-6: Polish + Expand

**Milestone: "Production Ready"**

- [ ] Error handling and retry logic for all adapters
- [ ] Logging and audit trail (who requested what, when, what happened)
- [ ] Rep onboarding flow (new rep texts in, gets set up)
- [ ] 10+ reps actively using the system
- [ ] Gary's daily workflow reduced by 50%+
- [ ] Basic inventory tracking via chat (rep texts "I have System X, Serial Y")
- [ ] Metrics dashboard (request volume, processing time, error rate) — can be a simple spreadsheet

**Key decisions at end of Phase 1:**
- **GO/NO-GO for Phase 2.** Is there a real product here?
- Are reps willing to pay? (Run pricing conversation with 5+ reps)
- Can this transfer to a second customer? (Identify prospect)
- Is Gary ready to pitch this to Shukla leadership for company-wide deal?

---

### Phase 2 — Scale (Months 7-12+)

**Goal:** Turn the Shukla MVP into a multi-tenant product. Acquire 2-3 more customers.

> Phase 2 infrastructure (multi-tenant, scaling, Kubernetes) is covered in [ARCHITECTURE.md](ARCHITECTURE.md). This section covers product and business milestones only.

#### Product Milestones

- [ ] Multi-tenant workspace isolation (each customer gets their own agent + config)
- [ ] Self-serve adapter configuration (connect your Freshdesk, your CRM, your shipping)
- [ ] Admin panel for ops supervisors (approval queues, override controls)
- [ ] Voice input (rep can leave a voice memo, AI transcribes and processes)
- [ ] Inventory tracking Layer 3 — database-backed, with reports
- [ ] Generic CRM adapter (Salesforce, HubSpot) for non-Epicor customers
- [ ] Generic helpdesk adapter (Zendesk, ServiceNow) for non-Freshdesk customers
- [ ] Generic shipping adapter (UPS, DHL) for non-FedEx customers

#### Business Milestones

- [ ] Shukla Medical company-wide contract (50+ reps)
- [ ] Second design partner signed (different industry vertical)
- [ ] Third customer (validates transferability)
- [ ] Revenue covers infrastructure costs
- [ ] Gary transitions from full-time Shukla employee to Atomik Bot full-time (or hybrid)

---

## Pricing Model

### Target Market Profile

Field sales reps in industries with:
- High-value transactions ($1K+ per deal)
- Complex logistics (shipping, rentals, returns)
- Mobile-first workforce (always in the field)
- Legacy back-office systems that aren't mobile-friendly

### Pricing Tiers

| Tier | Price | Target | Includes |
|---|---|---|---|
| **Rep Seat** | $99-149/mo per rep | Individual reps or small teams | Chat interface, order submission, status tracking |
| **Pro Seat** | $149-199/mo per rep | Reps + ops automation | Everything above + automated pipeline, shipping labels |
| **Enterprise** | Custom (per-company) | Company-wide deployment | All features + custom integrations, dedicated support, SLA |

### Pricing Logic

- Reps making $500K-2M+/year in commissions. $100-200/mo is invisible.
- ROI: If the bot saves a rep 30 min/day of admin work, that's 10+ hours/month. At $200+/hr effective rate, the bot pays for itself 10x over.
- Company-wide: Shukla with 100+ reps at $100/rep = $10K+/mo. Cheaper than hiring two more Garys.

### Phase 1 Pricing (Design Partner)

- Shukla reps: **Free during beta** (first 3 months)
- After beta: $99/mo per rep (discounted design partner rate)
- Company-wide deal: Negotiate separately with leadership after proving value
- Goal: 20 paying reps by end of Phase 1 = ~$2K/mo recurring

---

## What NOT to Build

These are tempting but wrong for now:

### ❌ Web Dashboard / React App
Chat IS the interface. Reps don't want another app. Ops supervisors can use existing Freshdesk/Epicor dashboards for oversight. If we need a dashboard later, it's Phase 2+.

### ❌ Custom CRM
We integrate with existing CRMs (Epicor, Salesforce, HubSpot). We don't replace them. The value is the AI orchestration layer on top, not the data store underneath.

### ❌ Mobile App
A native mobile app means App Store review, two platforms, update cycles, downloads. SMS/WhatsApp works on every phone, requires zero installation, and reps already use it. If we build a mobile app, it's Phase 3 at the earliest.

### ❌ Custom Helpdesk
Same logic as CRM. Freshdesk, Zendesk, ServiceNow already exist. We automate the flow between them, not replace them.

### ❌ Hardware / GPS Tracking
Inventory tracking starts as a software check-in/check-out system via chat. Physical GPS tags on surgical systems are interesting but are a hardware product — different business, different skills, different timeline. Revisit only if a customer demands it and will pay for development.

### ❌ AI Model Training / Fine-Tuning
We use frontier models (Claude, GPT-4) via API. No custom model training. The moat is in integration depth and workflow design, not model weights. Fine-tuning is a distraction.

### ❌ Billing / Payments Infrastructure
Use Stripe. Don't build billing. This is a solved problem.

### ❌ Multi-Language Support (Phase 1)
English only for Phase 1. Shukla's US reps all speak English. Internationalization is Phase 2+ if we get European customers.

---

## Decision Points & Kill Criteria

### Month 2 Checkpoint — "Is the core loop working?"

| Signal | Go | Pivot | Kill |
|---|---|---|---|
| NLP extraction accuracy | >80% correct | 50-80% (improve prompts) | <50% (fundamentally broken) |
| Rep adoption (beta testers) | 5+ reps using weekly | 2-4 reps, need better UX | 0-1 reps, no interest |
| Time saved per request | >50% reduction | 20-50% (some value) | <20% (not worth it) |
| Gary's sanity | Less stressed | Same stress, different kind | More stressed than before |

### Month 4 Checkpoint — "Is the full pipeline viable?"

| Signal | Go | Pivot | Kill |
|---|---|---|---|
| End-to-end automation | Works with approval gates | Partial — some steps manual | Can't connect to Epicor |
| Epicor API | Functional, documented | Limited but workable | Blocked (no API access, IT won't cooperate) |
| FedEx label generation | Automated | Semi-automated (manual steps) | API too expensive or unreliable |
| Rep satisfaction | "This is amazing" | "It's okay" | "I'd rather just call Gary" |

### Month 6 Checkpoint — "Is there a business here?"

| Signal | Go to Phase 2 | Pivot | Kill the product |
|---|---|---|---|
| Willingness to pay | 5+ reps say "yes, take my money" | Interest but price objections | No one will pay |
| Transferability | Identified second customer | Possible but needs work | Too Shukla-specific |
| Gary's career | Atomik enables promotion/independence | Side income, keep day job | Not worth the effort |
| Revenue potential | Path to $10K+/mo within 12 months | Path to $2-5K/mo | <$1K/mo ceiling |

### Hard Kill Criteria (Stop Immediately If...)

- **Shukla IT blocks API access** and there's no workaround. Without system access, there's no product.
- **Legal risk:** Shukla claims IP ownership despite being built on personal time/equipment. (Mitigate: document everything, use personal devices, consult attorney before Phase 1.)
- **OpenClaw dies or pivots** in a way that breaks the foundation. (Mitigate: architecture allows swapping the agent framework.)
- **Gary burns out.** Health > hustle. If nights/weekends pace isn't sustainable after 2 months, slow down or stop.
- **Better product exists.** If someone launches exactly this and it's good, don't compete — join them or pivot to a different niche.

---

## IP & Legal Protection

This is critical given that Gary is building this while employed at Shukla Medical.

### Protections in Place

- [x] Built on personal time (nights/weekends)
- [x] Built on personal equipment (personal VM, personal accounts)
- [x] OpenClaw is open source — no proprietary Shukla technology used
- [ ] Review employment agreement for IP assignment clauses
- [ ] Consult startup attorney before deploying at Shukla ($500-1000, worth it)
- [ ] Document all development timestamps (git history serves this purpose)
- [ ] Keep Shukla data and Atomik code completely separate

### IP Strategy

- Atomik Bot code = Gary's IP (personal project, personal time, personal equipment)
- Shukla-specific configuration (field mappings, workflows) = arguably gray area — keep it minimal and generic
- Adapter pattern means the product isn't dependent on any one customer's systems

---

## Technical Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Epicor API is poorly documented or limited | High | High | Start with read-only. Fall back to email-to-Epicor if API blocked. |
| Freshdesk rate limits during high volume | Medium | Medium | Queue + retry. Batch operations where possible. |
| FedEx API costs are prohibitive | Low | High | Research pricing early. Fall back to semi-automated (pre-fill form). |
| Reps won't adopt new workflow | Medium | High | Make it dead simple. Zero friction. If they can text, they can use it. |
| SMS costs scale poorly (Twilio) | Medium | Low | WhatsApp Business API is cheaper at scale. Switch channels. |
| Shukla IT is uncooperative | Medium | Critical | Build relationship first. Show value with Gmail+Freshdesk before asking for Epicor access. |
| OpenClaw breaking changes | Low | Medium | Pin versions. Abstract the agent layer. |
| Gary runs out of time | High | Critical | Scope ruthlessly. Ship small. Celebrate small wins. |

---

## Success Metrics

### Phase 1 KPIs

| Metric | Target | How to Measure |
|---|---|---|
| Requests processed via bot | 50+/month by Month 6 | Count in Freshdesk |
| Manual processing time saved | 50%+ reduction | Gary's time tracking |
| Rep adoption | 10+ active reps | Unique chat users per month |
| NLP accuracy | >85% correct extraction | Sample audit of 50 requests |
| End-to-end automation rate | >60% of requests need no manual intervention | Approval gate bypass rate |
| Rep satisfaction | NPS > 30 | Survey 10+ reps |

### Business KPIs (by end of Phase 1)

| Metric | Target |
|---|---|
| Monthly recurring revenue | $2K+ (20 paying reps) |
| Pipeline value | $10K+/mo (identified prospects) |
| Second customer identified | Yes/No |
| Shukla company-wide deal in discussion | Yes/No |

---

## Comparable Products & Positioning

| Company | What They Do | How We Differ |
|---|---|---|
| **Salesforce Field Service** | Field service management | Enterprise, expensive, not AI-native, not chat-first |
| **ServiceMax** | Field service for medical devices | Focused on technicians, not sales reps. No chat interface. |
| **Repsly** | Field team management | Retail-focused. Requires app download. No AI automation. |
| **Conversica** | AI sales assistant | Lead nurturing, not operations. Doesn't touch ERP/shipping. |
| **Custom chatbots** | Various | Dumb decision trees. No multi-system orchestration. |

**Our wedge:** We're the only solution that connects chat → helpdesk → ERP → shipping in one AI-orchestrated flow. Everyone else does one piece.

---

## Near-Term Action Items (Next 2 Weeks)

1. **Research Epicor/Kinetic REST API** — Documentation, authentication, available endpoints. Can we read/write orders? What permissions are needed?
2. **Research Freshdesk API** — Ticket creation, custom fields, webhook support. Rate limits.
3. **Research FedEx Developer API** — Label generation, tracking, pricing. Sandbox access.
4. **Set up Twilio account** — SMS sandbox for testing chat interface.
5. **Draft adapter interface spec** — Define the generic CRUD + webhook interface all adapters will implement.
6. **Legal consultation** — Find a startup attorney. Review employment agreement. Budget $500-1000.
7. **Talk to 3 reps informally** — Validate the chat interface concept. Would they use it? What would they text?

---

## Document Map

This roadmap is the strategic plan. Other documents cover specific areas:

| Document | Contents |
|---|---|
| **ROADMAP.md** (this file) | Strategy, phases, pricing, decisions, timelines |
| **[ARCHITECTURE.md](ARCHITECTURE.md)** | Infrastructure, deployment, scaling, security, multi-tenancy |
| **[AGENTS.md](../AGENTS.md)** | Agent configuration, workspace framework, operating modes |
| **[SOUL.md](../SOUL.md)** | Agent personality and identity |
| **[TOOLS.md](../TOOLS.md)** | Integration notes, SSH hosts, API keys, local config |
| **[WORKSPACE_FRAMEWORK.md](WORKSPACE_FRAMEWORK.md)** | How workspaces become the product (multi-tenant) |

---

*Built nights and weekends. Shipped with conviction. — Gary & Atomik*
