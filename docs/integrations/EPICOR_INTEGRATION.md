# Epicor Kinetic Integration Guide

> Epicor Kinetic is the ERP backend. When a rep's order is approved, Atomik creates a sales order in Epicor, validates inventory, and gets pricing. This is the system of record for fulfillment.

## API Overview

- **Base URL:** `https://{server}/api/v2/odata/{Company}`
- **API Version:** REST v2 (OData-based)
- **Format:** JSON (OData v4)
- **Authentication:** API Key or Basic Auth + Company/Site context
- **Docs:** Epicor ERP REST API Help (accessible via `{server}/api/help/v2`)

Epicor Kinetic exposes every Business Object (BO) as a RESTful OData endpoint. The key BOs for Atomik:

| Business Object | Endpoint | Purpose |
|----------------|----------|---------|
| SalesOrderSvc  | `/Erp.BO.SalesOrderSvc/` | Create/manage sales orders |
| CustomerSvc    | `/Erp.BO.CustomerSvc/` | Customer master records |
| PartSvc        | `/Erp.BO.PartSvc/` | Part/SKU catalog |
| PartBinSvc     | `/Erp.BO.PartBinSvc/` | Inventory by warehouse/bin |
| CustShipSvc    | `/Erp.BO.CustShipSvc/` | Shipment records |
| CustomerPartXRefSvc | `/Erp.BO.CustomerPartXRefSvc/` | Customer-specific part numbers |

---

## Authentication

### API Key Method (Recommended for Integrations)

```bash
curl -X GET "https://acme.epicorsaas.com/api/v2/odata/ACME/Erp.BO.SalesOrderSvc/SalesOrders" \
  -H "Authorization: Bearer {API_KEY}" \
  -H "X-API-Key: {API_KEY}" \
  -H "Content-Type: application/json"
```

### Basic Auth + Context Headers

```bash
curl -X GET "https://acme.epicorsaas.com/api/v2/odata/ACME/Erp.BO.SalesOrderSvc/SalesOrders" \
  -u "username:password" \
  -H "X-Company: ACME" \
  -H "X-Site: MfgSys" \
  -H "Content-Type: application/json"
```

### Required Context

Every request needs the company context. For multi-company setups, this determines which database:

- **Company** — the Epicor company code (e.g., `ACME`)
- **Site** — the plant/site code (e.g., `MfgSys`)

These go in the URL path (`/api/v2/odata/{Company}/...`) or headers.

---

## Key Endpoints

### Sales Orders — Create

This is the main integration point. After Freshdesk ticket approval, we create the SO.

**Step 1: Get a new order header (GetNewOrderHed method)**

```
POST /api/v2/odata/ACME/Erp.BO.SalesOrderSvc/GetNewOrderHed
```

```json
{
  "ds": {}
}
```

**Step 2: Set customer and order details**

```
PATCH /api/v2/odata/ACME/Erp.BO.SalesOrderSvc/SalesOrders({OrderNum})
```

```json
{
  "CustNum": 1234,
  "OrderDate": "2026-02-11",
  "NeedByDate": "2026-02-15",
  "RequestDate": "2026-02-15",
  "PONum": "FD-TICKET-5678",
  "OrderComment": "Atomik Bot order. Freshdesk #5678. Surgery date: 2026-02-16.",
  "ShipViaCode": "FEDEX-2DAY"
}
```

**Step 3: Add line items (GetNewOrderDtl)**

```
POST /api/v2/odata/ACME/Erp.BO.SalesOrderSvc/GetNewOrderDtl
```

```json
{
  "ds": {
    "OrderHed": [{ "OrderNum": 12345 }]
  }
}
```

Then update the line:

```
PATCH /api/v2/odata/ACME/Erp.BO.SalesOrderSvc/OrderDtls({Company},{OrderNum},{OrderLine})
```

```json
{
  "PartNum": "HIP-IMPL-001",
  "OrderQty": 2,
  "LotNum": "LOT-2024-A",
  "SerialNumber": "SN001",
  "LineDesc": "Hip Implant System, Size M",
  "NeedByDate": "2026-02-15"
}
```

### Sales Orders — Read

```
GET /api/v2/odata/ACME/Erp.BO.SalesOrderSvc/SalesOrders?$filter=PONum eq 'FD-TICKET-5678'&$expand=OrderDtls
```

OData query options:
- `$filter` — filter by any field
- `$select` — pick specific columns
- `$expand` — include related entities (line items, releases)
- `$top` / `$skip` — pagination
- `$orderby` — sorting

### Customers — Lookup/Create

**Search by name (avoid duplicates):**

```
GET /api/v2/odata/ACME/Erp.BO.CustomerSvc/Customers?$filter=contains(Name,'Memorial General')
```

**Create new customer:**

```
POST /api/v2/odata/ACME/Erp.BO.CustomerSvc/Customers
```

```json
{
  "Company": "ACME",
  "Name": "Memorial General Hospital",
  "Address1": "123 Medical Center Dr",
  "City": "Atlanta",
  "State": "GA",
  "Zip": "30301",
  "Country": "US",
  "PhoneNum": "555-123-4567",
  "CustGroup": "HOSPITAL",
  "TermsCode": "NET30"
}
```

### Inventory Check

Before creating an order, verify stock:

```
GET /api/v2/odata/ACME/Erp.BO.PartBinSvc/PartBins?$filter=PartNum eq 'HIP-IMPL-001' and OnhandQty gt 0
```

Response tells us available quantity per warehouse. If out of stock, we alert the rep before creating the SO.

### Parts — Validate SKU

```
GET /api/v2/odata/ACME/Erp.BO.PartSvc/Parts?$filter=PartNum eq 'HIP-IMPL-001'&$select=PartNum,PartDescription,TrackLots,TrackSerialNum,UnitPrice
```

Key fields:
- `TrackLots` — if true, lot number is required (most surgical devices)
- `TrackSerialNum` — if true, serial number is required (implantables)
- `UnitPrice` — base price for the line item

---

## Field Mapping: Freshdesk Ticket → Epicor Sales Order

| Freshdesk Field         | Epicor Field          | Notes                                |
|-------------------------|-----------------------|--------------------------------------|
| Ticket ID               | PONum                 | Cross-reference for traceability     |
| cf_hospital_name        | Customer.Name         | Look up or create customer           |
| cf_device_skus          | OrderDtl.PartNum      | Split on semicolons, one line per SKU|
| cf_device_quantities    | OrderDtl.OrderQty     | Matched by position with SKUs        |
| cf_lot_numbers          | OrderDtl.LotNum       | FDA traceability requirement         |
| cf_serial_numbers       | OrderDtl.SerialNumber | For implantable device tracking      |
| cf_shipping_priority    | ShipViaCode           | standard→FEDEX-GND, rush→FEDEX-2DAY, emergency→FEDEX-PO |
| cf_delivery_date_needed | NeedByDate            | Direct mapping                       |
| cf_surgery_date         | OrderComment          | Included in order notes              |
| Rep email               | —                     | Used to find SalesRep in Epicor      |

---

## Common Edge Cases

### Duplicate Customers

**Problem:** Hospital name has slight variations ("Memorial General" vs "Memorial General Hospital" vs "Memorial Gen.")

**Solution:**
1. Fuzzy search using `contains()` OData filter
2. Maintain a mapping table: `rep_phone + hospital_name → CustNum`
3. If ambiguous, ask the rep to confirm via chat
4. Never auto-create if >80% name match found — queue for human review

### Invalid SKUs

**Problem:** Rep types "hip implant" instead of "HIP-IMPL-001"

**Solution:**
1. Chat parser uses SKU aliases table (maintained in our DB)
2. Before Epicor call, validate all SKUs exist via PartSvc
3. If invalid, respond to rep: "I can't find that SKU. Did you mean: HIP-IMPL-001 (Hip Implant System)?"
4. Show top 3 fuzzy matches from the parts catalog

### Lot/Serial Required but Not Provided

**Problem:** Part requires lot tracking but rep didn't include it

**Solution:**
1. Check `Part.TrackLots` and `Part.TrackSerialNum` before creating order lines
2. If required but missing, ask rep via chat before proceeding
3. For consignment inventory, lot may already be known from the hospital's trunk stock

### Order Takes Too Long (Performance)

**Known issue:** Epicor SO creation can take 30-180 seconds for complex orders.

**Solution:**
1. Create order asynchronously — tell rep "Processing your order…"
2. Use a job queue (Bull/BullMQ) for Epicor operations
3. Notify rep via chat when complete or if error occurs

---

## Rate Limits & Performance

Epicor doesn't publish formal rate limits, but practical constraints:

- **Concurrent sessions:** Limited by license count (typically 5-25 API sessions)
- **Response time:** 1-5 seconds for simple reads, 30-180 seconds for SO creation
- **Batch size:** No built-in batch create — each SO line is a separate call
- **Connection pooling:** Reuse sessions; each new auth handshake is expensive

**Our approach:**
- Connection pool with max 5 concurrent Epicor sessions
- Queue orders and process sequentially to avoid license exhaustion
- Cache parts catalog and customer lookups (5-minute TTL)
- Monitor response times and alert if >60s consistently

---

## Atomik Pipeline Role

```
Freshdesk ticket approved (status → Open)
    │
    ▼
┌──────────────────────┐
│   EPICOR ADAPTER      │  ◄── YOU ARE HERE
│                        │
│  1. Validate SKUs      │
│  2. Check inventory    │
│  3. Find/create cust   │
│  4. Create SO header   │
│  5. Add line items     │
│  6. Return OrderNum    │
└──────────────────────┘
    │
    ▼
FedEx Adapter (ship it)
    │
    ▼
Update Freshdesk ticket with SO# and tracking#
    │
    ▼
Rep gets text: "✅ Order SO-12345 created. 2x HIP-IMPL-001 in stock. Shipping label generating..."
```

If any step fails, the Epicor adapter returns a structured error, and the orchestrator updates the Freshdesk ticket with the failure reason so a human can intervene.
