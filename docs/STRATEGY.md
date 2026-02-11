# Atomik Bot — Strategy

> Last updated: 2026-02-11

---

## One-Liner

**Atomik Bot is a mobile-first AI operations layer that lets field sales reps manage orders, shipping, and inventory through chat — no app, no desktop, no waiting on hold.**

## Elevator Pitch (60 seconds)

Field sales reps in medical devices, industrial equipment, and similar industries are on the road 24/7. They sell millions in revenue but still call the back office to place orders, request FedEx labels, and check inventory — because every tool they have is a desktop dashboard they can't use from a hospital parking lot.

Atomik Bot gives them a chat interface (WhatsApp, Telegram, SMS) that connects directly to their company's CRM, helpdesk, and shipping systems. The rep texts "I need 3 units of the 4.0mm extractor shipped overnight to Dr. Patel at Mass General" and it just happens. No portal. No hold music. No coordinator manually copying data between five systems.

We're starting with medical device field sales — our design partner has hundreds of reps across every US state — then expanding to any industry with field teams and broken back-office workflows.

---

## Problem

A field sales rep just closed a deal in a hospital OR. They need to:

1. Submit a replenishment order
2. Get a FedEx shipping label
3. Check if a specific SKU is in stock at the regional depot
4. Update the CRM with the case details

**What actually happens:** They call the back office. A coordinator answers, opens Freshdesk, creates a ticket, copies info into the CRM, logs into FedEx, generates a label, emails it back. The rep is driving to their next case and misses the email. They call again.

This loop repeats **dozens of times per day** across hundreds of reps. The coordinator (person like Gary) becomes a human API — translating voice calls into clicks across 4-5 disconnected systems.

**The cost:**
- Reps waste 30-60 min/day on admin instead of selling
- Coordinators are bottlenecks — one person, hundreds of reps
- Errors compound (wrong address, wrong SKU, missed orders)
- No visibility into where equipment actually is

**Why it persists:** Every vendor sells desktop-first tools. Salesforce, Freshdesk, Epicor — all assume the user is sitting at a computer. Field reps aren't. The gap gets filled by phone calls and human middleware.

---

## Solution

Three product layers, deployed incrementally:

### Layer 1: Rep-Facing Chat Interface
- WhatsApp, Telegram, SMS — channels reps already use
- Natural language: "Ship 2 units of SKU-4010 to Memorial Hospital, overnight"
- Order submission, status checks, quote requests, label generation
- Zero app downloads, zero training, zero desktop required

### Layer 2: Ops Automation Pipeline
- Incoming requests auto-route to the right system (Freshdesk ticket, CRM update, FedEx API)
- Email parsing → structured data → action
- Eliminates the human coordinator as bottleneck
- Audit trail for every transaction

### Layer 3: Inventory & Asset Tracking (Future)
- Know where every piece of equipment is in real time
- Rep check-in/check-out via chat
- Automated replenishment triggers
- Consignment inventory visibility

**Built on OpenClaw** (open-source AI agent framework). Atomik's IP is the integration adapters, workflow templates, and industry-specific configuration that turn a general-purpose agent into a field sales operations tool.

---

## Why Now

Three converging shifts make this possible for the first time:

1. **LLMs can parse messy field input.** A rep texts "need 3 extractors for Dr P at mass gen, overnight pls" — an LLM resolves that to a structured order. Rule-based systems couldn't. This is new as of ~2024.

2. **Chat platforms are universal infrastructure.** WhatsApp has 2B+ users. Every rep already has it. No app store, no MDM, no IT approval. The deployment cost is zero.

3. **API coverage is finally broad enough.** FedEx, Freshdesk, Google Workspace, most CRMs — all have APIs now. The plumbing exists; nobody's connected it for this user.

The window: incumbents (Salesforce, SAP) will eventually add chat interfaces, but they'll bolt it onto their existing desktop-first architecture. We're building chat-native from day one. The 18-24 month head start matters.

---

## Target Customer

### Beachhead: Medical Device Field Sales
- **Profile:** Independent or W-2 reps selling surgical instruments, implants, orthopedic devices
- **Size:** 50,000+ medical device reps in the US alone
- **Behavior:** In hospitals/ORs all day, phone-dependent, high revenue per rep ($500K-$5M+/yr)
- **Willingness to pay:** High — time is directly money. 30 min/day saved = more cases covered
- **Decision maker:** VP Sales or VP Operations at the device company; reps advocate bottom-up

### Design Partner: Shukla Medical
- Orthopedic surgical extraction devices
- Hundreds of reps, every US state
- Current stack: Freshdesk + Google Workspace + Epicor CRM + legacy C# web frontend
- Pain is acute, daily, and quantifiable

### Expansion Path
Medical devices → dental/surgical supplies → industrial equipment → any field sales org with a broken back office.

---

## Business Model & Pricing

| Component | Price | Notes |
|-----------|-------|-------|
| Per-rep subscription | $99-199/mo | Scales with feature tier |
| Company deployment | Custom | Volume discounts for 50+ reps |
| Setup / onboarding | $2,500-5,000 | One-time integration work |

**COGS strategy:** BYOK (Bring Your Own Key). Customers provide their own LLM API keys. Atomik doesn't absorb inference costs. This keeps gross margins >80% even at scale.

**Revenue before platform.** No fundraising planned. Goal is paying customers funding development. If the unit economics work at 10 reps, they work at 10,000.

---

## Competitive Landscape

| Category | Players | Gap |
|----------|---------|-----|
| CRM | Salesforce, HubSpot, Epicor | Desktop-first. Mobile apps exist but are clunky read-only dashboards. No chat-native workflow. |
| Helpdesk | Freshdesk, Zendesk | Built for support agents at desks, not field reps on the move. |
| Field sales tools | Veeva (pharma), Map My Customers | Veeva is pharma-locked and expensive. Most are route planners, not operations tools. |
| AI assistants | Generic copilots (ChatGPT, etc.) | No system integration. Can't actually place an order or generate a shipping label. |
| Chat-based ops | **Nobody** | This is the gap. No one connects chat → CRM → helpdesk → shipping for field teams. |

**Why we win:** We're not competing with Salesforce. We're the layer that sits on top of whatever systems the company already uses and makes them accessible via chat. We're additive, not replacement. That means faster sales cycles and no rip-and-replace objection.

---

## Moat & Defensibility

1. **Workflow depth.** Each customer's order flow, approval chain, shipping rules, and SKU catalog gets encoded into their Atomik instance. This configuration is months of work — not something a competitor replicates by launching a chat widget.

2. **Accumulated context.** Over time, the system learns rep preferences, common orders, doctor/hospital relationships, and seasonal patterns. This data compounds and makes the tool more valuable the longer it runs.

3. **Integration depth.** Every adapter (Freshdesk, Epicor, FedEx, Google Workspace) is battle-tested against real edge cases. The long tail of integration work is the moat — not the initial API call, but handling the 47 ways a FedEx label request can fail.

4. **Switching costs.** Once reps are texting orders instead of calling, going back to the old way feels like going back to fax machines. The behavioral habit is the lock-in.

5. **Distribution via reps.** Reps talk to each other. At conferences, in hospital lounges, on LinkedIn. One rep at Company A tells their friend at Company B. Field sales is a surprisingly tight network.

---

## Risks & Mitigations

| # | Risk | Severity | Mitigation |
|---|------|----------|------------|
| 1 | **Founder bandwidth** — solo, nights/weekends, full-time job | High | Ruthless scope control. Layer 1 only until revenue. Automate own workflow first. |
| 2 | **IP conflict with employer** — Shukla could claim ownership | High | All development on personal equipment, personal time, personal accounts. No Shukla proprietary data in product. Document everything. See IP notes below. |
| 3 | **Design partner ≠ market** — Shukla's problems may be unique | Medium | Validate with 2-3 non-Shukla companies before building beyond Layer 1. Talk to reps at trade shows. |
| 4 | **LLM reliability** — misinterpreted orders cause real-world errors | Medium | Confirmation step before any order executes. Human-in-the-loop for high-value transactions. Structured output validation. |
| 5 | **Incumbent response** — Salesforce adds chat-native features | Low (near-term) | 18-24 month window. Incumbents will build generic; we build deep for field sales. Speed + specificity wins. |

---

## Milestones

### Next 90 Days (Now → May 2026)
- Complete Layer 1 MVP: chat → order submission → confirmation
- Deploy with 3-5 Shukla reps as alpha users
- Validate: do reps actually use it? Does it reduce calls?
- Establish feedback loop for iteration

### 6 Months (→ Aug 2026)
- Layer 1 stable with 10-20 active reps
- Layer 2 started: automated Freshdesk ticket creation, FedEx label generation
- First revenue ($99/rep/mo from Shukla deployment)
- Begin outreach to 2nd design partner (non-Shukla, adjacent industry)

### 12 Months (→ Feb 2027)
- 2-3 paying customers, 50+ active reps
- Layer 2 operational (full ops automation pipeline)
- Revenue run rate sufficient to consider full-time transition
- Layer 3 scoped and early development started

*Detailed task-level planning lives in [ROADMAP.md](ROADMAP.md).*

---

## IP Protection

This is critical given Gary's employment at Shukla Medical:

1. **All development on personal equipment** — personal laptop, personal cloud accounts, personal API keys. Never on Shukla hardware or network.
2. **All development on personal time** — nights, weekends, PTO. Never during work hours.
3. **No Shukla proprietary data in the product** — no customer lists, no pricing data, no internal documents. The product is built on publicly available APIs and generic field sales workflows.
4. **OpenClaw is open source** — Atomik's value is in the configuration layer, not the underlying framework. This is clearly separable from any Shukla work.
5. **Document everything** — git commits are timestamped. Development happens on personal GitHub. Keep a paper trail.
6. **Review employment agreement** — understand non-compete and IP assignment clauses. Consult an attorney before any commercial launch.

The product solves a *category* problem (field sales ops), not a *Shukla-specific* problem. The insight came from lived experience, but the solution is general-purpose.

---

## Summary

Atomik Bot bets on one insight: **the next billion-dollar SaaS company won't have a dashboard — it'll have a chat thread.**

Field sales reps don't need another app. They need their existing apps to work from a text message. That's what we build.

Start small. One company. Five reps. Prove it works. Then scale.
