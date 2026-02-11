# Freshdesk Integration Guide

> Freshdesk is Atomik Bot's ticket management layer. Every order submitted by a field rep becomes a Freshdesk ticket — providing an audit trail, human review queue, and status tracking.

## API Overview

- **Base URL:** `https://{domain}.freshdesk.com/api/v2`
- **API Version:** v2 (current, stable)
- **Format:** JSON
- **Docs:** https://developers.freshdesk.com/api/

## Authentication

Freshdesk uses **API key authentication** via HTTP Basic Auth. The API key is the username; the password is literally `X`.

```bash
# Using curl
curl -u "YOUR_API_KEY:X" https://atomik.freshdesk.com/api/v2/tickets

# Or Base64 encode "API_KEY:X" in the Authorization header
Authorization: Basic base64("YOUR_API_KEY:X")
```

**Where to get the key:** Freshdesk Admin → Profile Settings → Your API Key

Each agent has their own API key. For Atomik, create a dedicated **bot agent** account.

---

## Rate Limits

| Plan       | Requests/min | Requests/hour |
|------------|-------------|---------------|
| Free       | —           | 50            |
| Growth     | —           | 200           |
| Pro        | —           | 400           |
| Enterprise | —           | 1000          |

- Rate limit info is in response headers: `X-RateLimit-Total`, `X-RateLimit-Remaining`, `X-RateLimit-Used-CurrentRequest`
- When exceeded: HTTP `429 Too Many Requests` with `Retry-After` header
- **Our approach:** Exponential backoff with jitter, respect `Retry-After`

---

## Key Endpoints

### Tickets

Tickets are the core object. Each rep order = one ticket.

#### Create Ticket

```
POST /api/v2/tickets
```

```json
{
  "subject": "Order: SKU-1234, SKU-5678",
  "description": "<p>Rep: John Smith<br>Hospital: Memorial General<br>Items: 2x SKU-1234 (Hip Implant), 1x SKU-5678 (Screw Kit)</p>",
  "email": "john.smith@acme-medical.com",
  "priority": 3,
  "status": 2,
  "type": "Order",
  "tags": ["atomik-bot", "surgical-order"],
  "custom_fields": {
    "cf_hospital_name": "Memorial General Hospital",
    "cf_device_skus": "SKU-1234;SKU-5678",
    "cf_device_quantities": "2;1",
    "cf_lot_numbers": "LOT-2024-A;LOT-2024-B",
    "cf_serial_numbers": "SN001;SN002;SN003",
    "cf_shipping_priority": "rush",
    "cf_delivery_date_needed": "2026-02-15",
    "cf_surgery_date": "2026-02-16",
    "cf_epicor_order_num": null,
    "cf_fedex_tracking": null,
    "cf_rep_phone": "+15551234567"
  }
}
```

**Status values:** 2=Open, 3=Pending, 4=Resolved, 5=Closed

**Priority values:** 1=Low, 2=Medium, 3=High, 4=Urgent

#### Update Ticket

```
PUT /api/v2/tickets/{id}
```

Used after Epicor order creation and FedEx label generation to stamp tracking info back on the ticket.

```json
{
  "status": 3,
  "custom_fields": {
    "cf_epicor_order_num": "SO-12345",
    "cf_fedex_tracking": "7489274892748927"
  }
}
```

#### List Tickets

```
GET /api/v2/tickets?updated_since=2026-02-10T00:00:00Z&per_page=100&page=1
```

- Max 100 per page, max page 300 (30,000 ticket limit via pagination)
- For more, use the `/api/v2/search/tickets` endpoint with query syntax
- Filter by custom fields: `GET /api/v2/search/tickets?query="custom_string:'cf_shipping_priority' = 'rush'"`

#### Search Tickets

```
GET /api/v2/search/tickets?query="status:2 AND tag:'atomik-bot'"
```

Supports Freshdesk query language for complex filters. Max 30 results per page.

### Contacts

Contacts map to sales reps. Created during onboarding.

#### Create Contact

```
POST /api/v2/contacts
```

```json
{
  "name": "John Smith",
  "email": "john.smith@acme-medical.com",
  "phone": "+15551234567",
  "mobile": "+15551234567",
  "company_id": 12345,
  "custom_fields": {
    "cf_rep_territory": "Southeast",
    "cf_epicor_customer_id": "CUST-001"
  }
}
```

#### Search Contacts by Phone

```
GET /api/v2/contacts?mobile=+15551234567
```

This is how we identify which rep is texting — look up contact by phone number.

### Companies

Companies map to medical device distributors/manufacturers (the rep's employer).

```
POST /api/v2/companies
```

```json
{
  "name": "Acme Medical Devices",
  "domains": ["acme-medical.com"],
  "custom_fields": {
    "cf_epicor_company_code": "ACME"
  }
}
```

---

## Custom Fields Setup

These custom fields must be created in Freshdesk Admin → Ticket Fields before the integration works:

| Field Name               | Type     | Purpose                              |
|--------------------------|----------|--------------------------------------|
| `cf_hospital_name`       | Text     | Delivery destination hospital        |
| `cf_device_skus`         | Text     | Semicolon-separated SKU list         |
| `cf_device_quantities`   | Text     | Semicolon-separated quantities       |
| `cf_lot_numbers`         | Text     | FDA-required lot tracking            |
| `cf_serial_numbers`      | Text     | For implantable devices              |
| `cf_shipping_priority`   | Dropdown | standard / rush / emergency          |
| `cf_delivery_date_needed`| Date     | When it must arrive                  |
| `cf_surgery_date`        | Date     | Surgical procedure date              |
| `cf_epicor_order_num`    | Text     | Stamped after Epicor SO creation     |
| `cf_fedex_tracking`      | Text     | Stamped after FedEx label creation   |
| `cf_rep_phone`           | Text     | Rep's WhatsApp/SMS number            |

Create via Admin → Ticket Fields → Add Custom Field, or via API:

```
POST /api/v2/admin/ticket_fields
```

---

## Webhooks

Webhooks push real-time ticket updates to Atomik so we can notify reps instantly.

### Setup

Freshdesk Admin → Admin → Automations → Webhooks, or via Automation Rules:

**Trigger rule:** When a ticket is updated → Webhook to `https://atomik-bot.example.com/webhooks/freshdesk`

### Webhook Payload

```json
{
  "freshdesk_webhook": {
    "ticket_id": 12345,
    "ticket_subject": "Order: SKU-1234",
    "ticket_status": "Resolved",
    "ticket_priority": "High",
    "ticket_custom_fields": {
      "cf_fedex_tracking": "7489274892748927"
    },
    "triggered_event": "ticket_updated"
  }
}
```

### Verification

Freshdesk doesn't sign webhooks with HMAC. **Mitigations:**

1. Use a secret URL path: `/webhooks/freshdesk/{random-secret-token}`
2. Validate the ticket exists by calling back to the Freshdesk API
3. IP allowlist Freshdesk's webhook IPs if possible

---

## Error Handling

| HTTP Status | Meaning                | Action                        |
|-------------|------------------------|-------------------------------|
| 400         | Validation error       | Log, don't retry, alert human |
| 401         | Bad API key            | Alert admin immediately       |
| 403         | Insufficient scope     | Check agent permissions       |
| 404         | Ticket not found       | Log, handle gracefully        |
| 409         | Conflict               | Re-read and retry             |
| 429         | Rate limited           | Backoff per `Retry-After`     |
| 500/502/503 | Server error           | Retry with backoff (max 3)    |

---

## Atomik Pipeline Role

```
Rep texts "order hip implant x2 for Memorial General rush"
    │
    ▼
Chat Parser extracts: SKUs, hospital, priority
    │
    ▼
┌─────────────────────┐
│  FRESHDESK ADAPTER   │  ◄── YOU ARE HERE
│  Create ticket        │
│  Stamp custom fields  │
│  Return ticket ID     │
└─────────────────────┘
    │
    ▼
Epicor Adapter (create sales order)
    │
    ▼
FedEx Adapter (generate label)
    │
    ▼
Freshdesk Adapter (update ticket with tracking #)
    │
    ▼
Rep gets text: "✅ Order SO-12345 shipped. Tracking: 7489274892748927"
```

Freshdesk is the **source of truth** for order status. If anything goes wrong downstream (Epicor rejects the order, FedEx can't generate a label), the ticket gets updated with the error and a human agent can intervene.
