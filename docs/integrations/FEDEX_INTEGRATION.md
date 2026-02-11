# FedEx Integration Guide

> FedEx handles the last mile. After Epicor creates the sales order, Atomik generates a FedEx shipping label, tracks the package, and handles return labels for post-surgery instrument returns.

## API Overview

- **Base URL (Production):** `https://apis.fedex.com`
- **Base URL (Sandbox):** `https://apis-sandbox.fedex.com`
- **API Version:** Ship API v1, Track API v1
- **Format:** JSON
- **Docs:** https://developer.fedex.com/api/en-us/home.html

Key APIs we use:

| API | Endpoint | Purpose |
|-----|----------|---------|
| Authorization | `/oauth/token` | Get access token |
| Ship | `/ship/v1/shipments` | Create shipment + label |
| Track | `/track/v1/trackingnumbers` | Track packages |
| Rate | `/rate/v1/rates/quotes` | Compare shipping costs |
| Pickup | `/pickup/v1/pickups` | Schedule courier pickup |

---

## Authentication

FedEx uses **OAuth 2.0 Client Credentials** flow.

### Get Access Token

```bash
curl -X POST "https://apis.fedex.com/oauth/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=client_credentials&client_id={API_KEY}&client_secret={SECRET_KEY}"
```

Response:

```json
{
  "access_token": "eyJhbGci...",
  "token_type": "bearer",
  "expires_in": 3600,
  "scope": "CXS"
}
```

**Key details:**
- Token expires in **1 hour** (3600 seconds)
- Cache the token and refresh 5 minutes before expiry
- Credentials come from your FedEx Developer Portal project
- Sandbox and production use different credentials

### Use Token in Requests

```bash
curl -X POST "https://apis.fedex.com/ship/v1/shipments" \
  -H "Authorization: Bearer {access_token}" \
  -H "Content-Type: application/json" \
  -H "X-locale: en_US" \
  -d '{...}'
```

---

## Create Shipment + Label

This is the primary integration point. After Epicor SO is created, we generate the label.

```
POST /ship/v1/shipments
```

### Request Body

```json
{
  "labelResponseOptions": "LABEL",
  "accountNumber": {
    "value": "123456789"
  },
  "requestedShipment": {
    "shipper": {
      "address": {
        "streetLines": ["100 Medical Device Way"],
        "city": "Memphis",
        "stateOrProvinceCode": "TN",
        "postalCode": "38118",
        "countryCode": "US"
      },
      "contact": {
        "personName": "Acme Medical Shipping",
        "phoneNumber": "9015551234",
        "companyName": "Acme Medical Devices"
      }
    },
    "recipients": [{
      "address": {
        "streetLines": ["123 Medical Center Dr", "Dock 3, Loading Bay B"],
        "city": "Atlanta",
        "stateOrProvinceCode": "GA",
        "postalCode": "30301",
        "countryCode": "US",
        "residential": false
      },
      "contact": {
        "personName": "Memorial General - Receiving",
        "phoneNumber": "4045559876",
        "companyName": "Memorial General Hospital"
      }
    }],
    "serviceType": "FEDEX_2_DAY",
    "packagingType": "YOUR_PACKAGING",
    "pickupType": "USE_SCHEDULED_PICKUP",
    "shippingChargesPayment": {
      "paymentType": "SENDER",
      "payor": {
        "responsibleParty": {
          "accountNumber": { "value": "123456789" }
        }
      }
    },
    "labelSpecification": {
      "labelFormatType": "COMMON2D",
      "imageType": "PDF",
      "labelStockType": "PAPER_4X6"
    },
    "requestedPackageLineItems": [{
      "weight": {
        "units": "LB",
        "value": 8.5
      },
      "dimensions": {
        "length": 14,
        "width": 12,
        "height": 8,
        "units": "IN"
      },
      "customerReferences": [{
        "customerReferenceType": "CUSTOMER_REFERENCE",
        "value": "SO-12345"
      }, {
        "customerReferenceType": "P_O_NUMBER",
        "value": "FD-TICKET-5678"
      }]
    }]
  }
}
```

### Response (Key Fields)

```json
{
  "transactionId": "uuid-here",
  "output": {
    "transactionShipments": [{
      "masterTrackingNumber": "7948927489274",
      "serviceType": "FEDEX_2_DAY",
      "shipDatestamp": "2026-02-11",
      "pieceResponses": [{
        "trackingNumber": "7948927489274",
        "packageDocuments": [{
          "contentType": "LABEL",
          "encodedLabel": "base64-encoded-PDF-here"
        }]
      }],
      "completedShipmentDetail": {
        "shipmentRating": {
          "actualRateType": "PAYOR_ACCOUNT_SHIPMENT",
          "shipmentRateDetails": [{
            "totalNetCharge": 24.50,
            "currency": "USD"
          }]
        }
      }
    }]
  }
}
```

---

## Label Format Options

| `imageType` | Format | Use Case |
|-------------|--------|----------|
| `PDF`       | PDF    | Email to warehouse, print on standard printer |
| `PNG`       | PNG    | Display in web UI, mobile-friendly |
| `ZPL2`      | ZPL    | Direct to Zebra thermal label printer |

For Atomik, we generate **PDF** by default (easy to email/text) and **ZPL** for warehouses with thermal printers.

The label comes back as a base64-encoded string in `packageDocuments[].encodedLabel`. Decode and store/send.

---

## Track Package

```
POST /track/v1/trackingnumbers
```

```json
{
  "includeDetailedScans": true,
  "trackingInfo": [{
    "trackingNumberInfo": {
      "trackingNumber": "7948927489274"
    }
  }]
}
```

Key response fields:

```json
{
  "output": {
    "completeTrackResults": [{
      "trackResults": [{
        "trackingNumberInfo": {
          "trackingNumber": "7948927489274"
        },
        "latestStatusDetail": {
          "code": "IT",
          "derivedCode": "IT",
          "statusByLocale": "In transit",
          "description": "In transit"
        },
        "dateAndTimes": [{
          "type": "ESTIMATED_DELIVERY",
          "dateTime": "2026-02-13T16:00:00-05:00"
        }],
        "scanEvents": [
          {
            "date": "2026-02-12T08:30:00-05:00",
            "eventDescription": "Departed FedEx location",
            "city": "Memphis",
            "stateOrProvinceCode": "TN"
          }
        ]
      }]
    }]
  }
}
```

**Status codes we care about:**
- `PU` — Picked up
- `IT` — In transit
- `OD` — Out for delivery
- `DL` — Delivered
- `DE` — Delivery exception

We poll tracking every 2 hours for active shipments and push status changes to the rep via chat.

---

## Rate Shopping

Before creating a shipment, get quotes for different service levels:

```
POST /rate/v1/rates/quotes
```

```json
{
  "accountNumber": { "value": "123456789" },
  "requestedShipment": {
    "shipper": { "address": { "postalCode": "38118", "countryCode": "US" } },
    "recipient": { "address": { "postalCode": "30301", "countryCode": "US" } },
    "requestedPackageLineItems": [{
      "weight": { "units": "LB", "value": 8.5 }
    }]
  }
}
```

Returns rates for all available services. We use this when the rep asks "what's the cheapest option?" or for standard orders where next-day isn't mandatory.

| Priority | Service Type | Typical Transit |
|----------|-------------|----------------|
| Emergency | `PRIORITY_OVERNIGHT` | Next business day AM |
| Rush | `FEDEX_2_DAY` | 2 business days |
| Standard | `FEDEX_GROUND` | 3-7 business days |

---

## Return Labels

Medical device orders often need return labels for loaner instruments after surgery.

```
POST /ship/v1/shipments
```

Same endpoint, but with `shipmentSpecialServices`:

```json
{
  "requestedShipment": {
    "shipmentSpecialServices": {
      "specialServiceTypes": ["RETURN_SHIPMENT"],
      "returnShipmentDetail": {
        "returnType": "PRINT_RETURN_LABEL",
        "returnEmailDetail": {
          "merchantPhoneNumber": "9015551234"
        }
      }
    },
    "shipper": {
      "comment": "This is the HOSPITAL (origin of return)",
      "address": { "...hospital address..." }
    },
    "recipients": [{
      "comment": "This is the WAREHOUSE (destination of return)",
      "address": { "...warehouse address..." }
    }],
    "serviceType": "FEDEX_GROUND",
    "labelSpecification": {
      "imageType": "PDF",
      "labelStockType": "PAPER_4X6"
    }
  }
}
```

**Return label types:**
- `PRINT_RETURN_LABEL` — Generate label now, include in outbound package
- `EMAIL_RETURN_LABEL` — FedEx emails the label to the recipient when ready

For surgical instrument returns, we generate at shipment time and include in the package. Rep texts "return label for SO-12345" and we email it to the hospital contact.

---

## Error Handling

| HTTP Status | Error Code | Meaning | Action |
|-------------|-----------|---------|--------|
| 401 | `NOT.AUTHORIZED.ERROR` | Token expired | Refresh OAuth token, retry |
| 400 | `INVALID.INPUT.EXCEPTION` | Bad request data | Log, fix data, don't retry |
| 400 | `SERVICE.UNAVAILABLE` | Service not available for route | Try alternate service |
| 404 | `TRACKING.TRACKINGNUMBER.NOTFOUND` | Unknown tracking number | May be too new; retry in 1hr |
| 429 | — | Rate limited | Backoff, retry |
| 500 | `SYSTEM.UNEXPECTED.ERROR` | FedEx server error | Retry with backoff |

FedEx sandbox rate limits: ~500 requests/day for test accounts. Production limits depend on account tier.

---

## Atomik Pipeline Role

```
Epicor sales order SO-12345 created
    │
    ▼
┌──────────────────────┐
│    FEDEX ADAPTER      │  ◄── YOU ARE HERE
│                        │
│  1. Rate shop (opt.)   │
│  2. Create shipment    │
│  3. Get label PDF      │
│  4. Store tracking #   │
│  5. Generate return    │
│     label (if needed)  │
└──────────────────────┘
    │
    ▼
Update Freshdesk ticket: cf_fedex_tracking = "7948927489274"
    │
    ▼
Rep gets text: "📦 Label generated for SO-12345. Tracking: 7948927489274. Est. delivery: Feb 13."
    │
    ▼
Background: Poll tracking every 2 hours
    │
    ▼
Rep gets text: "✅ SO-12345 delivered to Memorial General at 3:42 PM"
```

### Healthcare Shipment Features

FedEx offers **Monitoring & Intervention (MI)** and **Healthcare Identifier (HCID)** special services for time-sensitive medical shipments. If the customer's FedEx account has healthcare features enabled:

- Add `HCID` special service to prioritize the shipment in the FedEx network
- MI provides proactive monitoring and intervention if the shipment is at risk of delay
- Relevant for temperature-sensitive biologics or emergency surgical supplies

These are account-level features — must be enabled by FedEx account rep before API use.
