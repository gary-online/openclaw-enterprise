# Sales Rep Onboarding Guide

> How a new field sales rep goes from "never heard of this" to submitting their first order via text. This covers the technical flow, the data we collect, and the first-use experience.

## Overview

```
Rep gets Atomik number from manager
    │
    ▼
Rep texts "hi" or "start"
    │
    ▼
Bot: verification + profile setup (3-5 min)
    │
    ▼
Rep is live — can submit orders, check inventory, track shipments
```

---

## Step 1: First Contact

Rep texts the Atomik bot number (WhatsApp or SMS). The bot doesn't recognize the phone number.

**Bot response:**

> 👋 Hey! I'm Atomik — your order assistant. I don't have you in the system yet.
>
> To get started, I need to verify your identity. What's your **work email address**?

---

## Step 2: Email Verification

Rep provides email. Bot sends a 6-digit verification code to that email.

**Why email verification:**
- Confirms the rep works for the client company (email domain match)
- Links their phone number to their Freshdesk contact
- Prevents unauthorized access to the ordering system

**Bot flow:**

> I just sent a verification code to **j.smith@acme-medical.com**. Check your inbox (and spam folder) and text me the 6-digit code.

Rep texts: `482917`

> ✅ Verified! Let's set up your profile.

**Behind the scenes:**
1. Check if email exists in Freshdesk contacts → if yes, link phone to existing contact
2. Check if email domain matches authorized company domains
3. If no Freshdesk contact exists, create one
4. Store phone → email → Freshdesk contact ID mapping

---

## Step 3: Profile Setup

Bot collects the minimum info needed to process orders:

**Bot:**

> What's your **full name**?

Rep: `John Smith`

> What **territory** do you cover? (e.g., Southeast, Northeast, West Coast)

Rep: `Southeast`

> Last one — what's the **default shipping address** for your orders? Most reps use their main hospital or distributor warehouse.
>
> Just text the full address, like: "Memorial General Hospital, 123 Medical Center Dr, Atlanta, GA 30301"

Rep: `Memorial General Hospital, 123 Medical Center Dr, Atlanta GA 30301`

> Got it. Here's your profile:
>
> 📋 **John Smith**
> 📧 j.smith@acme-medical.com
> 📱 +1 (555) 123-4567
> 🗺️ Territory: Southeast
> 🏥 Default ship-to: Memorial General Hospital, Atlanta, GA
>
> Everything look right? (yes/no)

---

## Step 4: System Records Created

Once confirmed, Atomik creates/updates records in all connected systems:

### Freshdesk Contact

```json
{
  "name": "John Smith",
  "email": "j.smith@acme-medical.com",
  "mobile": "+15551234567",
  "company_id": 12345,
  "custom_fields": {
    "cf_rep_territory": "Southeast",
    "cf_epicor_customer_id": "CUST-MEM-001",
    "cf_onboarded_at": "2026-02-11",
    "cf_default_ship_to": "Memorial General Hospital, Atlanta, GA"
  }
}
```

### Epicor Customer (if new hospital)

If the default hospital doesn't exist in Epicor, create it:

```json
{
  "Name": "Memorial General Hospital",
  "Address1": "123 Medical Center Dr",
  "City": "Atlanta",
  "State": "GA",
  "Zip": "30301",
  "Country": "US",
  "CustGroup": "HOSPITAL",
  "TermsCode": "NET30"
}
```

### Internal Mapping (Atomik DB)

```json
{
  "phone": "+15551234567",
  "email": "j.smith@acme-medical.com",
  "name": "John Smith",
  "territory": "Southeast",
  "freshdeskContactId": 67890,
  "epicorCustomerId": "CUST-MEM-001",
  "defaultShipTo": {
    "name": "Memorial General Hospital",
    "address": "123 Medical Center Dr, Atlanta, GA 30301"
  },
  "onboardedAt": "2026-02-11T14:30:00Z",
  "status": "active"
}
```

---

## Step 5: First-Use Tutorial (Guided First Order)

Immediately after profile setup, walk the rep through their first order:

**Bot:**

> 🎓 **Quick tutorial!** Let me show you how to place an order. It takes about 30 seconds.
>
> Just text me what you need, like this:
>
> *"2 hip implants SKU-1234 for Memorial General, rush delivery"*
>
> Want to try it now, or would you rather explore first? Text **order** to try, or **help** to see everything I can do.

### If rep texts "order" or a sample order:

> Got it! Let me confirm:
>
> 📦 **New Order**
> 🏥 Memorial General Hospital, Atlanta, GA
> 📋 Items:
>   - 2x HIP-IMPL-001 (Hip Implant System) — ✅ In stock
> 🚚 Rush delivery (est. 2 business days)
>
> Should I submit this? (yes/no)

### If rep confirms:

> ✅ Order submitted!
>
> I'll text you updates as it moves through:
> 1. ⏳ Ticket created (Freshdesk #5678)
> 2. 📝 Sales order created (SO-12345)
> 3. 📦 Shipping label generated (Tracking: 7948927489274)
> 4. 🚚 Shipped — est. delivery Feb 13
>
> You can check status anytime by texting **"status SO-12345"** or **"track 7948927489274"**.

### If rep texts "help":

> Here's what I can do:
>
> 📦 **Order** — "order 3x SKU-1234 for [hospital]"
> 📊 **Inventory** — "check stock SKU-1234"
> 🔍 **Status** — "status SO-12345"
> 📍 **Track** — "track [tracking number]"
> 🏥 **Ship-to** — "change ship-to [new address]"
> 🔄 **Return** — "return label for SO-12345"
> 📋 **History** — "my orders" or "orders this week"
>
> Just text naturally — I'll figure out what you need.

---

## Info Required from Rep

| Field | Required | When Collected | Where Stored |
|-------|----------|---------------|--------------|
| Phone number | ✅ | Automatic (from incoming text) | Atomik DB, Freshdesk |
| Work email | ✅ | Onboarding step 2 | Atomik DB, Freshdesk |
| Full name | ✅ | Onboarding step 3 | Atomik DB, Freshdesk, Epicor |
| Territory | ✅ | Onboarding step 3 | Atomik DB, Freshdesk |
| Default ship-to | ✅ | Onboarding step 3 | Atomik DB, Epicor |
| Company/employer | Auto | Derived from email domain | Freshdesk company |
| Epicor customer ID | Auto | Created during onboarding | Atomik DB mapping |

---

## Identity Mapping

Every interaction starts with phone number identification:

```
Incoming text from +15551234567
    │
    ▼
Atomik DB lookup: phone → rep profile
    │
    ├── Found → proceed with order/query
    │
    └── Not found → trigger onboarding flow
```

The phone number is the **primary key** across all systems:

```
Phone: +15551234567
    ├── Atomik DB: rep profile (canonical)
    ├── Freshdesk: Contact #67890 (mobile field)
    ├── Epicor: linked via cf_epicor_customer_id in Freshdesk
    └── WhatsApp/SMS: conversation thread
```

---

## Edge Cases

### Rep changes phone number
- Rep texts from new number: triggers onboarding
- During email verification, system detects existing profile
- Bot: "Looks like you already have an account under a different number. Want to update to this new number?"
- After confirmation, update phone in all systems

### Rep covers multiple hospitals
- Default ship-to is just the default — rep can specify any address per order
- Bot learns frequently used addresses and offers suggestions
- "Ship to Memorial General? Or did you mean Emory Hospital this time?"

### Rep leaves the company
- Admin marks rep as inactive in Atomik DB
- Freshdesk contact stays (audit trail) but bot stops responding to their number
- Bot: "I'm sorry, your account has been deactivated. Please contact your manager."

### Multiple reps at same hospital
- Each rep has their own phone/profile
- Hospital (Epicor customer) is shared — same CustNum
- Orders are tagged with the specific rep who submitted

---

## Admin Onboarding Checklist

Before a rep can be onboarded, the admin needs:

- [ ] Atomik bot phone number active (WhatsApp Business API or Twilio SMS)
- [ ] Company email domain added to authorized domains list
- [ ] Freshdesk company record created for the rep's employer
- [ ] Epicor customer groups configured (HOSPITAL, CLINIC, etc.)
- [ ] SKU alias table populated (common names → Epicor part numbers)
- [ ] Shipping accounts configured (FedEx account number linked)
- [ ] Welcome email template ready (sent after onboarding completes)
