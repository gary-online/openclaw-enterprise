# TOOLS.md - Sales Operations Stack

> This file defines the tools and integrations your AI field sales assistant uses. Each tool includes setup instructions, capabilities, and status. Stack: Freshdesk + Epicor/Kinetic + FedEx + Google Workspace.

## Configuration Status

**Deployment date:** 2026-02-11
**Last updated:** 2026-02-11
**Template:** sales-rep (medical device)

### Setup Checklist
- [ ] LLM API configured (OpenRouter or Anthropic — required)
- [ ] WhatsApp/SMS channel enabled (primary rep interface)
- [ ] Freshdesk API connected (ticketing)
- [ ] Epicor/Kinetic REST API connected (ERP/CRM — orders, inventory, customers)
- [ ] FedEx Ship Manager API connected (labels, tracking)
- [ ] Google Workspace connected (Gmail + Calendar)
- [ ] Web search (Brave) API key configured
- [ ] Workflows plugin enabled (for scheduled tasks)
- [ ] Memory-core plugin active (default)

---

## Core Integrations

### Freshdesk (Helpdesk & Ticketing)

**Status:** Required — launch integration
**Purpose:** Create and track tickets for every order, shipment, and service request. Central audit trail for all rep activity.

**API Details:**
- Base URL: `https://shuklamedical.freshdesk.com/api/v2/`
- Authentication: API key (per-agent key in credentials)
- Rate limit: 1000 requests/hour (more than sufficient)
- Documentation: https://developers.freshdesk.com/api/

**Setup:**
```bash
# Store Freshdesk API key
echo "FRESHDESK_API_KEY=your_key_here" >> ~/.openclaw/credentials/.env
echo "FRESHDESK_DOMAIN=shuklamedical" >> ~/.openclaw/credentials/.env

# Verify connection
curl -u "API_KEY:X" https://shuklamedical.freshdesk.com/api/v2/tickets?per_page=1
```

**Capabilities:**
- **Create tickets:** New order → new ticket with all details (device, hospital, surgeon, dates)
- **Update tickets:** Add shipping info, tracking numbers, status changes
- **Read tickets:** Look up order status, history, open items for a rep
- **Search:** Find tickets by rep, hospital, device, status
- **Custom fields:** Map to order type, surgery date, device, hospital, surgeon
- **Tags:** Auto-tag with rep name, territory, device type, urgency level

**Ticket Template (auto-created for each order):**
```
Subject: [ORDER_TYPE] — [DEVICE] — [HOSPITAL] — [SURGERY_DATE]
Description:
  Rep: [REP_NAME]
  Device: [DEVICE_NAME] (Size [SIZE])
  Hospital: [HOSPITAL_NAME], [CITY] [STATE]
  Surgeon: Dr. [SURGEON_NAME]
  Surgery Date: [DATE]
  Order Type: Rental / Purchase / Demo
  Quantity: [QTY]
  Epicor Order: [SO_NUMBER]
  FedEx Tracking: [TRACKING] (added after label generation)
Priority: [URGENT/HIGH/MEDIUM/NORMAL] (based on surgery date)
Tags: [rep_name], [territory], [device_type]
```

**Freshdesk Custom Fields to Configure:**
| Field | Type | Values |
|-------|------|--------|
| Surgery Date | Date | — |
| Device Type | Dropdown | Hip Extraction, Tibial Kit, Femoral Head, Screw Extraction, Cement Removal |
| Device Size | Dropdown | 2, 3, 4, N/A |
| Order Type | Dropdown | Rental, Purchase, Demo, Consignment, Return |
| Hospital | Text | — |
| Surgeon | Text | — |
| Epicor Order # | Text | — |
| FedEx Tracking | Text | — |
| Rep Name | Text | (auto-filled) |
| Territory | Text | (auto-filled) |

---

### Epicor/Kinetic (ERP — Orders, Inventory, Customers)

**Status:** Required — launch integration
**Purpose:** Source of truth for orders, inventory, customer accounts, and pricing. The AI reads inventory and creates sales orders here.

**API Details:**
- Base URL: `https://[EPICOR_INSTANCE].epicorsaas.com/api/v2/odata/[COMPANY]/`
- Authentication: API Key or Basic Auth (per Epicor configuration)
- Protocol: OData REST API
- Documentation: Epicor Kinetic REST API Guide (version 2023.2+)

**Setup:**
```bash
# Store Epicor credentials
echo "EPICOR_BASE_URL=https://instance.epicorsaas.com" >> ~/.openclaw/credentials/.env
echo "EPICOR_API_KEY=your_key_here" >> ~/.openclaw/credentials/.env
echo "EPICOR_COMPANY=ShklaMed" >> ~/.openclaw/credentials/.env
```

**Capabilities — Read (autonomous):**
- **Inventory:** Check stock levels by part number, warehouse, lot
  - Endpoint: `Erp.BO.PartSvc/Parts` + `Erp.BO.PartBinSvc/PartBins`
  - Data: Quantity on hand, quantity allocated, quantity available, warehouse location
- **Customers:** Look up hospital accounts, addresses, credit terms
  - Endpoint: `Erp.BO.CustomerSvc/Customers`
  - Data: Customer ID, name, address, ship-to addresses, credit status, sales history
- **Pricing:** Look up current price list for devices
  - Endpoint: `Erp.BO.PriceListSvc/PriceLists`
- **Order history:** Pull past orders by customer, rep, date range
  - Endpoint: `Erp.BO.SalesOrderSvc/SalesOrders`
- **Rental tracking:** Check loaner/rental status and return dates
  - Custom BAQ or UD table for rental tracking

**Capabilities — Write (with rep confirmation):**
- **Create sales order:** New order entry with header + line items
  - Endpoint: `Erp.BO.SalesOrderSvc/SalesOrders` (POST)
  - Required: Customer ID, Part Number, Quantity, Need-By Date, Salesperson
- **Update order:** Modify dates, quantities, shipping instructions
  - Endpoint: `Erp.BO.SalesOrderSvc/SalesOrders(OrderNum)` (PATCH)

**Epicor Data Mapping:**
| Atomik Concept | Epicor Entity | Key Field |
|---------------|---------------|-----------|
| Device | Part | PartNum |
| Hospital | Customer | CustNum / CustID |
| Order | Sales Order | OrderNum |
| Rep | Salesperson | SalesRepCode |
| Warehouse | Warehouse | WarehouseCode |
| Surgery Date | Order Line | NeedByDate |
| Rental | (Custom UD table) | RentalID |

**Important Epicor Notes:**
- Epicor uses `CustNum` (internal) and `CustID` (human-readable) — always store both
- Sales orders need a valid `CustNum`, `PartNum`, and `SalesRepCode`
- Inventory is real-time but may lag by a few minutes during batch processing
- Need-By Date should be set to surgery date minus 1 day (delivery buffer)

---

### FedEx (Shipping & Tracking)

**Status:** Required — launch integration
**Purpose:** Generate shipping labels, track packages, create return labels. Replaces the manual process of Gary logging into Ship Manager.

**API Details:**
- Base URL: `https://apis.fedex.com/` (production) or `https://apis-sandbox.fedex.com/` (test)
- Authentication: OAuth 2.0 (Client ID + Client Secret → Bearer Token)
- Key endpoints:
  - Ship: `POST /ship/v1/shipments` — create shipment and generate label
  - Track: `POST /track/v1/trackingnumbers` — track by number
  - Rate: `POST /rate/v1/rates/quotes` — get shipping rates
  - Cancel: `PUT /ship/v1/shipments/cancel` — cancel shipment
- Documentation: https://developer.fedex.com/api/en-us/catalog.html

**Setup:**
```bash
# Store FedEx API credentials
echo "FEDEX_CLIENT_ID=your_client_id" >> ~/.openclaw/credentials/.env
echo "FEDEX_CLIENT_SECRET=your_client_secret" >> ~/.openclaw/credentials/.env
echo "FEDEX_ACCOUNT_NUMBER=your_account_number" >> ~/.openclaw/credentials/.env

# Ship-from address (Shukla Medical warehouse)
echo "SHIP_FROM_NAME=Shukla Medical" >> ~/.openclaw/credentials/.env
echo "SHIP_FROM_STREET=123 Industrial Blvd" >> ~/.openclaw/credentials/.env
echo "SHIP_FROM_CITY=Linwood" >> ~/.openclaw/credentials/.env
echo "SHIP_FROM_STATE=NJ" >> ~/.openclaw/credentials/.env
echo "SHIP_FROM_ZIP=08221" >> ~/.openclaw/credentials/.env
echo "SHIP_FROM_PHONE=6095551234" >> ~/.openclaw/credentials/.env
```

**Capabilities:**
- **Create shipment:** Generate label with PDF download link
  - Ship-from: Shukla Medical warehouse (Linwood, NJ)
  - Ship-to: Hospital address (from Epicor customer record)
  - Service: Auto-selected based on surgery date urgency (see AGENTS.md)
  - Package: FedEx Box or custom dimensions based on device
  - Reference fields: Epicor order number, Freshdesk ticket number
  - Special handling: "MEDICAL DEVICE — FRAGILE" flag
- **Track shipment:** Real-time status, estimated delivery, exceptions
- **Create return label:** Hospital → Shukla Medical warehouse
- **Cancel shipment:** Cancel before pickup
- **Get rates:** Compare service options and costs

**Label Delivery:**
1. Generate label via API → receive PDF
2. Send PDF to rep via WhatsApp attachment
3. Also email to rep (for forwarding to hospital)
4. Store tracking number in Freshdesk ticket + Epicor order

**FedEx Service Codes:**
| Service | Code | Use When |
|---------|------|----------|
| FedEx Same Day | `SAME_DAY` | Emergency (surgery today) |
| FedEx Priority Overnight | `PRIORITY_OVERNIGHT` | Surgery within 48h |
| FedEx Standard Overnight | `STANDARD_OVERNIGHT` | Surgery within 3 days |
| FedEx 2Day | `FEDEX_2_DAY` | Surgery within 1 week |
| FedEx Express Saver | `FEDEX_EXPRESS_SAVER` | Surgery 1+ week out |
| FedEx Ground | `FEDEX_GROUND` | Returns (no urgency) |

---

### Google Workspace (Email + Calendar)

**Status:** Required — launch integration
**Purpose:** Send/receive emails (order confirmations, labels, hospital communications), calendar for case scheduling.

**Setup:**
```bash
# Google Workspace is configured via the google-workspace MCP tools
# See main TOOLS.md for OAuth setup details

# Gmail capabilities:
# - Read incoming emails (order requests that come via email instead of text)
# - Send emails with attachments (FedEx labels, product spec sheets)
# - Draft emails for rep approval (surgeon communications)
# - Search email history

# Calendar capabilities:
# - Read surgery schedule / case calendar
# - Create calendar events for upcoming cases
# - Set reminders for pre-surgery checklists
```

**Email Use Cases:**
- Forward FedEx label PDFs to reps and hospital contacts
- Send order confirmations with all details
- Draft surgeon outreach emails for rep approval
- Send product spec sheets and marketing materials
- Read incoming order requests from reps who email instead of text

**Calendar Use Cases:**
- Create events for each scheduled surgery case
- Set 48h and 24h reminders for pre-surgery checklists
- Track rep availability for case coverage
- Block time for device delivery windows

---

## Communication Channels

### WhatsApp Business API

**Status:** Primary channel — launch integration
**Purpose:** Main interface for reps to submit orders, check status, and receive updates via text.

**Setup:**
```bash
# WhatsApp Business API via Meta Cloud API or third-party BSP
# Configured as an OpenClaw channel

openclaw channels add --channel whatsapp \
  --phone-number-id '[PHONE_NUMBER_ID]' \
  --access-token '[WHATSAPP_ACCESS_TOKEN]' \
  --verify-token '[WEBHOOK_VERIFY_TOKEN]'
```

**Capabilities:**
- Receive text messages from paired reps
- Send text responses (order confirmations, tracking, inventory)
- Send document attachments (FedEx label PDFs)
- Send template messages (order confirmations, delivery alerts)
- Read receipts (know when rep saw the message)

### SMS (Twilio)

**Status:** Fallback channel
**Purpose:** Backup for reps who don't use WhatsApp or when WhatsApp is unavailable.

**Setup:**
```bash
echo "TWILIO_ACCOUNT_SID=your_sid" >> ~/.openclaw/credentials/.env
echo "TWILIO_AUTH_TOKEN=your_token" >> ~/.openclaw/credentials/.env
echo "TWILIO_PHONE_NUMBER=+1XXXXXXXXXX" >> ~/.openclaw/credentials/.env
```

---

## Support Integrations

### Brave Search API
**Status:** Active
**Purpose:** Look up hospital addresses, surgeon info, product comparisons, general knowledge queries from reps.

**Configuration:**
```bash
openclaw config set tools.web.search.apiKey '[BRAVE_API_KEY]'
```

**Used by:**
- Admin Assistant mode (hospital lookups, product info)
- Case Scheduling (hospital address verification)
- General rep questions

---

## Scheduled Tasks

### Workflow Schedule
| Task | Schedule | Mode | Description |
|------|----------|------|-------------|
| Weekly case calendar | Monday 7:00 AM (rep TZ) | Case Scheduling | Full week's cases with delivery status |
| Daily inventory check | Daily 6:30 AM | Inventory Tracking | Flag low-stock devices |
| Pre-surgery checklist | 48h before each case | Case Scheduling | Confirm delivery, flag issues |
| Delivery confirmation | Day of surgery, 7:00 AM | Shipping & Logistics | Confirm device received at hospital |
| Overdue return alerts | Daily 9:00 AM | Inventory Tracking | Flag rentals past return date |
| Monthly rep stats | 1st of month, 8:00 AM | Admin Assistant | Cases, revenue, returns for prior month |
| FedEx tracking poll | Every 4 hours (active shipments) | Shipping & Logistics | Check for delays or exceptions |

---

## Data Flow

### Order Lifecycle
```
Rep texts order → Atomik parses → Confirms with rep
    ↓
Rep confirms → Freshdesk ticket created → Epicor order created
    ↓
Inventory verified → FedEx label generated → Label sent to rep
    ↓
Device ships → Tracking updates → Delivery confirmed
    ↓
Surgery happens → Rep texts "done" → Return label generated
    ↓
Device returns → Received at warehouse → Epicor updated → Freshdesk closed
```

### System of Record
| Data | System of Record | Other Systems |
|------|-----------------|---------------|
| Orders | Epicor/Kinetic | Freshdesk (ticket), FedEx (shipment) |
| Inventory | Epicor/Kinetic | — |
| Customer accounts | Epicor/Kinetic | Freshdesk (contacts) |
| Pricing | Epicor/Kinetic | — |
| Tickets/audit trail | Freshdesk | — |
| Shipments | FedEx | Freshdesk (tracking #), Epicor (ship date) |
| Communications | Gmail + WhatsApp | Freshdesk (logged) |
| Case calendar | Google Calendar | Freshdesk (surgery date field) |

---

## Security & Credentials

### Where Credentials Live
```
~/.openclaw/credentials/
├── .env                        # API keys (LLM, Brave, FedEx, Freshdesk, Epicor, Twilio)
├── google-credentials.json     # GCP OAuth for Gmail/Calendar
├── whatsapp-config.json        # WhatsApp Business API config
└── fedex-oauth-token.json      # FedEx OAuth token (auto-refreshed)
```

### Security Rules
- Credentials directory: chmod 700 (owner-only access)
- .env file: chmod 600 (owner read/write only)
- Never committed to git (.gitignore enforced)
- Never displayed in messages, logs, or rep communications
- PHI compliance: No patient names, diagnoses, or medical records stored — only surgeon names, hospital names, and device details
- Rep isolation: Each rep instance only accesses their own territory data

### Credential Rotation Schedule
| Credential | Rotation | How |
|-----------|----------|-----|
| LLM API key | 90 days | Regenerate in provider dashboard |
| Brave API key | 90 days | Regenerate at brave.com/search/api |
| Freshdesk API key | 90 days | Regenerate in Freshdesk admin |
| Epicor API key | Per IT policy | Coordinate with Epicor admin |
| FedEx OAuth | Auto-refresh | Handled by OAuth library (token expires hourly) |
| Google OAuth | Auto-refresh | Handled by OAuth library |
| WhatsApp token | 90 days | Regenerate in Meta Business Suite |
| Twilio token | 90 days | Regenerate in Twilio console |

---

## Cost Tracking

### Monthly Cost Estimate
| Tool | Cost | Notes |
|------|------|-------|
| LLM API (Anthropic/OpenRouter) | $100-300/month | Depends on message volume |
| Brave Search | $0-5/month | Free tier usually sufficient |
| Google Workspace | $0 | Included with existing subscription |
| Freshdesk | $0 | Existing subscription |
| Epicor/Kinetic | $0 | Existing subscription (API access included) |
| FedEx API | $0 | Shipping costs are per-label (existing account) |
| WhatsApp Business | $0-50/month | Per-conversation pricing after 1000 free/month |
| Twilio SMS | $0-20/month | Fallback only, low volume |
| **Total tools cost** | **$100-375/month** | Excludes Atomik Bot subscription |

**ROI context:** If Atomik saves 1 coordinator hour per day ($25-40/hr), the tooling cost pays for itself in the first week. If it enables even 1 additional case per rep per month ($5K revenue), the ROI is 15-50x.

---

## Troubleshooting

### Freshdesk Not Creating Tickets
- Verify API key: `curl -u "API_KEY:X" https://shuklamedical.freshdesk.com/api/v2/tickets?per_page=1`
- Check rate limits (1000/hr — unlikely to hit)
- Verify custom fields exist and match expected values

### Epicor Connection Issues
- Check VPN/network access to Epicor instance
- Verify API key hasn't expired
- Test: `curl -H "Authorization: Bearer API_KEY" https://instance.epicorsaas.com/api/v2/odata/Company/`
- Common issue: Epicor session timeouts — ensure connection pooling

### FedEx Label Generation Failing
- Check OAuth token refresh: token expires every 60 minutes
- Verify account number is correct
- Test with sandbox first: `https://apis-sandbox.fedex.com/`
- Common issue: Address validation — ensure hospital addresses match FedEx format

### WhatsApp Messages Not Delivering
- Check webhook URL is accessible (Tailscale Funnel or public endpoint)
- Verify phone number is registered with Meta Business
- Check message template approval status (for template messages)
- Review Meta webhook logs

### Getting Help
1. Check logs: `journalctl --user -u openclaw-gateway -f`
2. Check Freshdesk for failed tickets
3. Run health check: `openclaw doctor`
4. Contact Gary (operations coordinator) for manual fallback

---

*Last updated: 2026-02-11*
*Template: sales-rep (medical device)*
*Customized for: Shukla Medical field reps*
