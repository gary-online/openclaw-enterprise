# Atomik Bot Architecture

## Product Overview

Atomik Bot is a mobile-first AI operations layer for field medical device sales reps. Instead of calling a coordinator to place orders, track shipments, or check inventory, reps text a number and the bot handles it — creating tickets, placing ERP orders, generating shipping labels, and responding with status updates.

**Design Partner:** Shukla Medical — orthopedic surgical extraction devices, hundreds of field reps, ~$5K/surgery instrument rentals.

**The Problem:** Every order flows through a human coordinator (Gary). Reps call in, Gary enters it in the ERP, tracks shipments, updates reps. It doesn't scale. Atomik Bot automates that entire loop.

## Three-Layer Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        ATOMIK BOT LAYERS                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Layer 1: REP-FACING CHAT INTERFACE                             │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  WhatsApp / SMS  ←→  Twilio  ←→  OpenClaw Agent          │  │
│  │                                                           │  │
│  │  "I need a set of K-wires sent to Dr. Patel at            │  │
│  │   Memorial Hospital for Thursday's surgery"               │  │
│  └───────────────────────────────────────────────────────────┘  │
│                              │                                   │
│  Layer 2: OPS AUTOMATION PIPELINE                               │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Gmail → Freshdesk ticket → Epicor/Kinetic order →        │  │
│  │  FedEx label → Google Calendar → Status back to rep       │  │
│  └───────────────────────────────────────────────────────────┘  │
│                              │                                   │
│  Layer 3: INVENTORY & ASSET TRACKING (Future)                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Kit locations, consignment tracking, utilization          │  │
│  │  analytics, reorder triggers, par level management        │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Architecture Evolution

```
Phase 0              Phase 1                   Phase 2
(COMPLETE)           (Next)                    (Future)

┌──────────────┐     ┌──────────────────┐      ┌──────────────────┐
│ Gary's VM    │     │ One VM, Shukla   │      │ Multi-tenant     │
│ Dev env +    │ --> │ reps live,       │ -->  │ platform for     │
│ integration  │     │ adapter layer    │      │ other med device │
│ scaffolding  │     │ to existing sys  │      │ companies        │
└──────────────┘     └──────────────────┘      └──────────────────┘

Prove workflow       Deploy with reps          Package & sell
```

---

## End-to-End Data Flow

```
┌──────────┐    ┌─────────┐    ┌───────────────────────────────────────┐
│ Field    │    │         │    │           ATOMIK BOT (OpenClaw)        │
│ Sales    │    │ Twilio  │    │                                       │
│ Rep      │    │         │    │  ┌─────────────┐                     │
│          │    │ WhatsApp│    │  │  NLU Layer  │  Parse intent:      │
│ "Ship    ├───►│ /SMS    ├───►│  │  (Claude)   │  order, track,     │
│  K-wires │    │ Gateway │    │  │             │  status, cancel     │
│  to Dr.  │    │         │    │  └──────┬──────┘                     │
│  Patel   │    │         │    │         │                            │
│  for     │    │         │    │         ▼                            │
│  Thurs"  │    │         │    │  ┌──────────────┐                   │
│          │    │         │    │  │ Adapter Layer │                   │
│          │    │         │    │  │              │                    │
│          │    │         │    │  │  ┌─────────┐ │  Create ticket    │
│          │    │         │    │  │  │Freshdesk├─┼──► #ORD-4521      │
│          │    │         │    │  │  └─────────┘ │                    │
│          │    │         │    │  │              │                    │
│          │    │         │    │  │  ┌─────────┐ │  Sales order      │
│          │    │         │    │  │  │Epicor/  ├─┼──► SO-88712       │
│          │    │         │    │  │  │Kinetic  │ │                    │
│          │    │         │    │  │  └─────────┘ │                    │
│          │    │         │    │  │              │                    │
│          │    │         │    │  │  ┌─────────┐ │  Shipping label   │
│          │    │         │    │  │  │ FedEx   ├─┼──► 7749 0123 4567 │
│          │    │         │    │  │  └─────────┘ │                    │
│          │    │         │    │  │              │                    │
│          │    │         │    │  │  ┌─────────┐ │  Confirmation     │
│          │    │         │    │  │  │ Google  ├─┼──► email + cal    │
│          │    │         │    │  │  │Workspace│ │                    │
│          │    │         │    │  │  └─────────┘ │                    │
│          │    │         │    │  └──────────────┘                   │
│          │    │         │    │         │                            │
│          │    │         │    │         ▼                            │
│          │    │         │    │  ┌──────────────┐                   │
│          │    │         │    │  │  Response    │                   │
│  ✅ Got  │    │         │    │  │  Composer    │                   │
│  it! K-  │◄──┤         │◄───┤  │              │                   │
│  wire set│    │         │    │  │ "✅ Order    │                   │
│  ships   │    │         │    │  │  confirmed.  │                   │
│  Wed AM  │    │         │    │  │  Ships Wed   │                   │
│  FedEx   │    │         │    │  │  AM. FedEx   │                   │
│  7749..  │    │         │    │  │  7749..."    │                   │
└──────────┘    └─────────┘    └───────────────────────────────────────┘
```

---

## Adapter Architecture

Every external system connects through a generic adapter interface. This is what makes Atomik Bot portable across medical device companies — swap the adapters, keep the workflow.

```
┌──────────────────────────────────────────────────────────────────┐
│                      ADAPTER INTERFACE                            │
│                                                                  │
│  Every adapter implements:                                       │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  interface Adapter {                                       │  │
│  │    connect():    Promise<void>        // auth + init       │  │
│  │    healthCheck(): Promise<boolean>    // is service up?    │  │
│  │    disconnect():  Promise<void>       // cleanup           │  │
│  │  }                                                         │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  Domain-specific interfaces extend it:                           │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │TicketAdapter │  │ ERPAdapter   │  │ShippingAdapter│          │
│  ├──────────────┤  ├──────────────┤  ├──────────────┤          │
│  │createTicket()│  │createOrder() │  │createLabel() │          │
│  │updateTicket()│  │getInventory()│  │getTracking() │          │
│  │getTicket()   │  │getPricing()  │  │cancelShip()  │          │
│  │addNote()     │  │checkStock()  │  │getRate()     │          │
│  │resolve()     │  │updateOrder() │  │              │          │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
│         │                 │                 │                    │
│         ▼                 ▼                 ▼                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Freshdesk   │  │   Epicor/    │  │    FedEx     │          │
│  │  Adapter     │  │   Kinetic    │  │   Adapter    │          │
│  │              │  │   Adapter    │  │              │          │
│  │ REST API v2  │  │ REST/OData   │  │ OAuth2 REST  │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                  │
│  Phase 2 — same interface, different implementations:            │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Zendesk     │  │    SAP       │  │    UPS       │          │
│  │  Adapter     │  │   Adapter    │  │   Adapter    │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Salesforce   │  │  NetSuite   │  │   DHL        │          │
│  │  Adapter     │  │   Adapter    │  │   Adapter    │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└──────────────────────────────────────────────────────────────────┘
```

### Adapter Configuration (per tenant)

```yaml
# adapters.yaml — Shukla Medical
ticketing:
  provider: freshdesk
  domain: shukla.freshdesk.com
  api_key: ${FRESHDESK_API_KEY}
  custom_fields:
    surgeon_name: cf_surgeon
    hospital: cf_facility
    product_set: cf_instrument_set
    surgery_date: cf_procedure_date

erp:
  provider: epicor-kinetic
  base_url: ${EPICOR_BASE_URL}
  company: SHUKLA
  auth: oauth2
  mappings:
    product_catalog: BAQ_InstrumentSets
    pricing: BAQ_RentalPricing
    inventory: BAQ_KitAvailability

shipping:
  provider: fedex
  account_number: ${FEDEX_ACCOUNT}
  auth: oauth2
  defaults:
    service_type: FEDEX_2_DAY
    package_type: FEDEX_BOX
    shipper_address: shukla_warehouse_nj

chat:
  provider: twilio
  account_sid: ${TWILIO_SID}
  channels:
    - whatsapp
    - sms
  phone_number: ${TWILIO_PHONE}
```

---

## Phase 0: Development Environment (COMPLETE)

> **Status:** ✅ Live and running. Gary's personal assistant + integration scaffolding.

### Purpose
Phase 0 is the foundation:
- OpenClaw running as Gary's AI co-founder and daily work assistant
- Integration scaffolding being built against Shukla's real systems
- Eating our own dog food — every workflow Gary automates for himself becomes a product feature
- Google Workspace integration live (Gmail, Docs, Sheets, Calendar)

### Infrastructure

```
┌─────────────────────────────────────────────────────────────────┐
│                    PHASE 0: GARY'S DEV ENVIRONMENT               │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   ┌─────────────────────┐          ┌──────────────────────┐     │
│   │     debian host     │          │    GitHub (private)  │     │
│   │                     │          │    gary-online/      │     │
│   │  KVM hypervisor     │          │    openclaw-         │     │
│   │  Tailscale VPN      │◄────────►│    enterprise        │     │
│   │  Primary dev box    │   sync   │                      │     │
│   │                     │          └──────────────────────┘     │
│   └──────────┬──────────┘                                       │
│              │ KVM guest                                         │
│              ▼                                                   │
│   ┌──────────────────────────┐                                  │
│   │      openclaw-vm         │                                  │
│   │   Ubuntu, Tailscale IP   │                                  │
│   │                          │                                  │
│   │   ┌──────────────────┐   │     ┌─────────────────────────┐ │
│   │   │  OpenClaw Gateway│   │     │   External Services     │ │
│   │   │  Port 18789      │   │     │                         │ │
│   │   │  systemd service │   │────►│  Google Workspace (✅)  │ │
│   │   │  Node.js 22      │   │     │  HubSpot CRM (✅)       │ │
│   │   └──────────────────┘   │     │  Brave Search (✅)      │ │
│   │                          │     │  Freshdesk (⬜ next)    │ │
│   │   ~/.openclaw/           │     │  Epicor/Kinetic (⬜)    │ │
│   │   ├── workspace/         │     │  FedEx (⬜)             │ │
│   │   ├── credentials/.env   │     │  Twilio (⬜)            │ │
│   │   └── logs/              │     └─────────────────────────┘ │
│   └──────────────────────────┘                                  │
│                                                                  │
│   Access: Tailscale VPN only (SSH + web UI via tunnel)          │
└─────────────────────────────────────────────────────────────────┘
```

### Components

| Component | Details |
|-----------|---------|
| **debian host** | Physical desktop, KVM hypervisor |
| **openclaw-vm** | Ubuntu KVM guest, Tailscale networked |
| **Node.js 22** | Runtime for OpenClaw |
| **OpenClaw Gateway** | systemd user service, port 18789 |
| **Security** | UFW + fail2ban + auditd + SSH key-only |
| **Access** | Tailscale VPN → SSH tunnel → web UI |
| **Cost** | $0/month (owned hardware) |

---

## Phase 1: Shukla Medical Deployment

> **Status:** Next — deploy with real reps on one VM with adapter layer

### Purpose
Phase 1 proves the product works with real field reps:
- Same VM, add Twilio webhook endpoint for inbound rep messages
- Build and connect adapters to Shukla's existing Freshdesk, Epicor, and FedEx accounts
- Onboard 5-10 reps for alpha testing
- Gary stays in the loop as human-in-the-middle initially (approve orders before they hit ERP)

### Infrastructure

```
┌─────────────────────────────────────────────────────────────────┐
│                    PHASE 1: SHUKLA MEDICAL LIVE                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────┐                                                 │
│  │ Rep phones │ (WhatsApp / SMS)                                │
│  │ in field   │                                                 │
│  └─────┬──────┘                                                 │
│        │                                                         │
│        ▼                                                         │
│  ┌────────────┐     webhook      ┌────────────────────────────┐ │
│  │   Twilio   ├─────────────────►│    Cloud VM (or same VM)   │ │
│  │  WhatsApp  │                  │    with public endpoint    │ │
│  │  + SMS     │◄─────────────────┤                            │ │
│  └────────────┘     response     │  ┌──────────────────────┐  │ │
│                                  │  │   OpenClaw Gateway   │  │ │
│                                  │  │                      │  │ │
│                                  │  │  ┌────────────────┐  │  │ │
│                                  │  │  │ Twilio Adapter │  │  │ │
│                                  │  │  │ (inbound/out)  │  │  │ │
│                                  │  │  └────────────────┘  │  │ │
│                                  │  │                      │  │ │
│                                  │  │  ┌────────────────┐  │  │ │
│                                  │  │  │ Freshdesk      │  │  │ │
│                                  │  │  │ Adapter        │──┼──┼─► Shukla Freshdesk
│                                  │  │  └────────────────┘  │  │ │
│                                  │  │                      │  │ │
│                                  │  │  ┌────────────────┐  │  │ │
│                                  │  │  │ Epicor/Kinetic │  │  │ │
│                                  │  │  │ Adapter        │──┼──┼─► Shukla ERP
│                                  │  │  └────────────────┘  │  │ │
│                                  │  │                      │  │ │
│                                  │  │  ┌────────────────┐  │  │ │
│                                  │  │  │ FedEx Adapter  │  │  │ │
│                                  │  │  │                │──┼──┼─► FedEx API
│                                  │  │  └────────────────┘  │  │ │
│                                  │  │                      │  │ │
│                                  │  │  ┌────────────────┐  │  │ │
│                                  │  │  │ Google         │  │  │ │
│                                  │  │  │ Workspace      │──┼──┼─► Gmail, Calendar
│                                  │  │  └────────────────┘  │  │ │
│                                  │  └──────────────────────┘  │ │
│                                  │                            │ │
│                                  │  ┌──────────────────────┐  │ │
│                                  │  │  Human-in-the-loop   │  │ │
│                                  │  │  Gary gets Slack/SMS  │  │ │
│                                  │  │  approval request     │  │ │
│                                  │  │  before ERP write     │  │ │
│                                  │  └──────────────────────┘  │ │
│                                  └────────────────────────────┘ │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Phase 1 Components

| Component | Details |
|-----------|---------|
| **Compute** | Cloud VM (DigitalOcean 2 vCPU / 4GB) or upgraded current VM with public endpoint |
| **Chat Gateway** | Twilio (WhatsApp Business + SMS), webhook to OpenClaw |
| **Ticketing** | Freshdesk REST API v2 (Shukla's existing instance) |
| **ERP** | Epicor/Kinetic REST API (Shukla's existing cloud instance) |
| **Shipping** | FedEx REST API (Shukla's shipper account) |
| **Email/Calendar** | Google Workspace (confirmations, scheduling) |
| **AI/Orchestration** | OpenClaw + Claude (intent parsing, workflow routing) |
| **Approval Flow** | Human-in-the-loop via SMS/Slack for ERP writes (initial safety net) |
| **SSL** | Let's Encrypt (required for Twilio webhooks) |
| **Monthly cost** | ~$24 VM + ~$20 Twilio + API model costs |

### Phase 1 Order Flow (Detailed)

```
1. Rep texts: "Need hip extraction set for Dr. Chen, Valley General, next Tuesday"
                    │
2. Twilio webhook ──► OpenClaw receives message
                    │
3. NLU (Claude) ────► Parse: {
                    │    intent: "new_order",
                    │    product: "hip extraction set",
                    │    surgeon: "Dr. Chen",
                    │    facility: "Valley General Hospital",
                    │    date: "next Tuesday"
                    │  }
                    │
4. Validation ──────► Check: Is rep authorized? Product exists?
                    │         Inventory available? Date valid?
                    │
5. Freshdesk ───────► Create ticket #ORD-4521
                    │  Fields: rep, surgeon, facility, product, date
                    │
6. Approval ────────► Gary gets: "New order from Mike R. —
                    │  hip extraction set → Valley General, Tue.
                    │  Approve? [Y/N]"
                    │
7. Gary approves ───► Epicor/Kinetic: Create sales order SO-88712
                    │
8. FedEx ───────────► Generate label, schedule pickup
                    │  Tracking: 7749 0123 4567
                    │
9. Confirmation ────► Email to hospital surgical coordinator
                    │  Calendar hold for surgery date
                    │
10. Rep gets text ──► "✅ Confirmed: Hip extraction set ships
                       Mon AM to Valley General. FedEx 7749...
                       Surgery: Tue with Dr. Chen."
```

### Why Phase 1 Works on One VM

✅ **Advantages:**
- **Low latency to Shukla systems**: Adapters connect directly to their existing tools
- **Gary stays in control**: Human approval before ERP writes during alpha
- **Single codebase**: No multi-tenant complexity yet
- **Fast iteration**: SSH in, fix adapter, restart, done
- **Shukla pays nothing extra**: Uses their existing Freshdesk/Epicor/FedEx

❌ **Limitations:**
- **Single point of failure**: VM down = bot offline (acceptable for alpha)
- **Not multi-tenant**: One company only
- **Manual deployment**: Gary deploys everything himself

---

## Phase 2: Multi-Tenant Platform

> **Status:** Future — after Shukla validation, 6-12 months out

### Purpose
Phase 2 packages the proven Shukla workflow for other medical device companies:
- Each company gets isolated instance with their own adapter config
- Self-service onboarding (connect your Freshdesk/ERP/shipping)
- Company-specific product catalogs, pricing rules, approval workflows
- Shared infrastructure, isolated data

### Infrastructure

```
┌─────────────────────────────────────────────────────────────────┐
│                    PHASE 2: MULTI-TENANT PLATFORM                │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ Shukla reps  │  │ Stryker reps │  │ Zimmer reps  │  ...     │
│  │ (WhatsApp)   │  │ (SMS)        │  │ (WhatsApp)   │          │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
│         │                 │                 │                    │
│         └────────────┬────┴────────┬────────┘                   │
│                      ▼             ▼                             │
│               ┌──────────────────────────┐                      │
│               │    Twilio Router         │                      │
│               │  (routes by phone #)     │                      │
│               └────────────┬─────────────┘                      │
│                            │                                     │
│              ┌─────────────┼─────────────┐                      │
│              ▼             ▼             ▼                       │
│  ┌────────────────┐ ┌────────────────┐ ┌────────────────┐      │
│  │  Shukla        │ │  Customer B    │ │  Customer C    │      │
│  │  Instance      │ │  Instance      │ │  Instance      │      │
│  │                │ │                │ │                │      │
│  │ adapters.yaml: │ │ adapters.yaml: │ │ adapters.yaml: │      │
│  │  Freshdesk     │ │  Zendesk       │ │  Salesforce    │      │
│  │  Epicor        │ │  SAP           │ │  NetSuite      │      │
│  │  FedEx         │ │  UPS           │ │  FedEx         │      │
│  │                │ │                │ │                │      │
│  │ product_catalog│ │ product_catalog│ │ product_catalog│      │
│  │ pricing_rules  │ │ pricing_rules  │ │ pricing_rules  │      │
│  │ approval_flow  │ │ approval_flow  │ │ approval_flow  │      │
│  └────────────────┘ └────────────────┘ └────────────────┘      │
│                                                                  │
│  Shared Services:                                               │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ PostgreSQL (tenant metadata) │ Redis (session/queue)     │   │
│  │ Prometheus + Grafana         │ Centralized logging       │   │
│  │ Billing (Stripe)             │ Admin dashboard           │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Deployment: Container-per-tenant (Docker Compose or K8s)       │
│  Each tenant = isolated OpenClaw instance + adapter config      │
│  Shared infra = DB, monitoring, billing                         │
└─────────────────────────────────────────────────────────────────┘
```

### Phase 2 — What Changes

| Aspect | Phase 1 (Shukla only) | Phase 2 (Multi-tenant) |
|--------|----------------------|----------------------|
| **Tenants** | 1 | 10-100+ |
| **Adapters** | Freshdesk + Epicor + FedEx | Pluggable per tenant |
| **Product catalog** | Hardcoded Shukla products | Per-tenant config |
| **Deployment** | Single VM, manual | Container orchestration |
| **Onboarding** | Gary does it | Self-service portal |
| **Billing** | Invoice | Stripe subscription |
| **Monitoring** | journalctl | Prometheus + Grafana |

### Phase 2 Transition Triggers

Don't build Phase 2 until ALL of these are true:
1. ✅ Shukla reps actively using the bot (not just testing)
2. ✅ At least 2 other med device companies want in
3. ✅ Adapter interface is stable (no breaking changes for 30+ days)
4. ✅ Revenue from Shukla covers infrastructure costs
5. ✅ Gary can't keep up with manual onboarding requests

---

## Security Model

### HIPAA-Adjacent Considerations

Atomik Bot handles medical device logistics, not patient health records (PHI). However, the data is HIPAA-adjacent — surgeon names, hospital info, surgery schedules, and patient-adjacent logistics. We treat it with near-HIPAA rigor.

```
┌────────────────────────────────────────────────────────────────┐
│                    SECURITY MODEL                               │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│  DATA CLASSIFICATION                                           │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  HIGH: Surgeon names, hospital, surgery dates          │    │
│  │        (could identify patients indirectly)            │    │
│  │  MEDIUM: Product catalog, pricing, rep assignments     │    │
│  │  LOW: Order status, tracking numbers, shipment ETAs    │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                 │
│  ENCRYPTION                                                    │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  In transit: TLS 1.2+ everywhere (Twilio, APIs, SSH)   │    │
│  │  At rest: Encrypted VM disk, encrypted credentials     │    │
│  │  Secrets: .env file with 600 perms, never in git       │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                 │
│  ACCESS CONTROL                                                │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Phase 0-1: Tailscale VPN + SSH key-only               │    │
│  │  Rep auth: Twilio sender ID → verified rep roster      │    │
│  │  API creds: Per-service, minimum required scopes       │    │
│  │  Admin: Gary only (Phase 1), role-based (Phase 2)      │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                 │
│  AUDIT & LOGGING                                               │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Every order action logged with timestamp + actor       │    │
│  │  Freshdesk ticket = audit trail for each order          │    │
│  │  auditd monitors credential file access                 │    │
│  │  Twilio logs all message history                        │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                 │
│  NETWORK SECURITY (Phase 0-1)                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  UFW: SSH from Tailscale only, 443 for webhooks         │    │
│  │  fail2ban: brute-force protection                       │    │
│  │  systemd sandboxing: ProtectSystem, NoNewPrivileges     │    │
│  │  No database exposed to internet                        │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                 │
│  REP VERIFICATION                                              │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Phone number must be on approved rep roster            │    │
│  │  Unknown numbers get: "Not authorized. Contact admin."  │    │
│  │  Rep roster synced from Epicor employee records         │    │
│  │  Deactivated reps blocked within 1 hour                 │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                 │
└────────────────────────────────────────────────────────────────┘
```

---

## Infrastructure Components (All Phases)

| Component | Phase 0 | Phase 1 | Phase 2 |
|-----------|---------|---------|---------|
| **Compute** | KVM VM on debian | Cloud VM (DO/AWS) | Container orchestration |
| **Chat** | — | Twilio (WhatsApp + SMS) | Twilio (multi-number) |
| **AI/Orchestration** | OpenClaw + Claude | OpenClaw + Claude | OpenClaw + Claude |
| **Ticketing** | — | Freshdesk (Shukla's) | Per-tenant (Freshdesk/Zendesk/etc) |
| **ERP** | — | Epicor/Kinetic (Shukla's) | Per-tenant (Epicor/SAP/NetSuite) |
| **Shipping** | — | FedEx (Shukla's account) | Per-tenant (FedEx/UPS/DHL) |
| **Email** | Google Workspace | Google Workspace | Per-tenant |
| **Networking** | Tailscale VPN | Public IP + TLS | Load balancer + TLS |
| **Secrets** | .env file | .env file | Vault / K8s Secrets |
| **Monitoring** | journalctl | journalctl + uptime check | Prometheus + Grafana |
| **Deployment** | Manual git pull | SSH + restart | API + container deploy |
| **Backup** | Git | VM snapshots | Automated snapshots |

---

## Cost Analysis

### Phase 0 (Current)
| Item | Monthly Cost |
|------|-------------|
| Infrastructure (owned hardware) | $0 |
| OpenRouter/Anthropic API | ~$20-50 |
| **Total** | **~$20-50/month** |

### Phase 1 (Shukla Deployment)
| Item | Monthly Cost |
|------|-------------|
| Cloud VM (2 vCPU, 4GB) | $24 |
| Twilio (WhatsApp + SMS, ~500 msgs) | $20-40 |
| AI model API (Claude, ~2K orders/mo) | $50-100 |
| Domain + SSL | $1 |
| FedEx API | $0 (Shukla's account) |
| Freshdesk API | $0 (Shukla's account) |
| Epicor API | $0 (Shukla's account) |
| **Total** | **~$95-165/month** |

**Revenue model:** If Shukla processes ~200 surgeries/month at $5K each, even a 1% efficiency gain = $10K/month value. Pricing TBD but $500-2000/month is defensible.

### Phase 2 (Multi-Tenant)
| Item | Monthly Cost |
|------|-------------|
| Base infrastructure (3 nodes) | $200-400 |
| Per-tenant marginal cost | ~$10-15 |
| Twilio (per tenant) | $20-40 |
| AI API (per tenant) | $50-100 |
| Monitoring/logging | $50 |
| **10 tenants total** | **~$1,000-2,000/month** |

**Break-even:** At $1K/month per tenant, 2 tenants cover infrastructure. 10 tenants = 5-10x margin.

---

## Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Chat Gateway** | Twilio | WhatsApp Business API + SMS |
| **AI Orchestration** | OpenClaw | Agent framework, workflow routing |
| **LLM** | Claude (Anthropic) | Intent parsing, response generation |
| **Ticketing** | Freshdesk | Order lifecycle tracking |
| **ERP** | Epicor/Kinetic | Inventory, orders, pricing |
| **Shipping** | FedEx | Labels, tracking, rates |
| **Email/Calendar** | Google Workspace | Confirmations, scheduling |
| **Runtime** | Node.js 22 | OpenClaw runtime |
| **OS** | Ubuntu 22.04 | Server OS |
| **VPN** | Tailscale | Secure admin access |
| **Process Manager** | systemd | Service lifecycle |
| **Version Control** | GitHub (private) | Code + workspace |

---

## Decision Framework

**Still in Phase 0 if:**
- Building/testing adapter integrations
- No rep-facing chat endpoint yet
- Gary is the only user

**Ready for Phase 1 when:**
- Twilio webhook endpoint works
- At least Freshdesk adapter functional
- 5+ reps volunteered for alpha testing
- Gary can approve orders via mobile

**Ready for Phase 2 when:**
- Shukla reps use it daily without Gary approving every order
- 2+ other companies asking "can we get this?"
- Adapter interface hasn't changed in 30+ days
- Revenue covers infra costs

---

## Next Steps

- **Now:** Build Freshdesk adapter (first external system integration)
- **Next:** Twilio inbound webhook + rep verification
- **Then:** Epicor/Kinetic read-only adapter (inventory check, pricing lookup)
- **Then:** FedEx adapter (label generation)
- **Then:** End-to-end order flow with Gary as human-in-the-loop
- **Then:** Onboard 5-10 Shukla reps for alpha
- **6-12 months:** Evaluate Phase 2 based on demand from other companies
