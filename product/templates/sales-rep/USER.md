# USER.md - Field Sales Rep Profile

> This file tells your AI assistant who you are, what you sell, and how you work. The more accurate this is, the better your assistant performs. Pre-filled with Shukla Medical defaults — customize per rep during onboarding.

## About You

### Basic Information
**Name:** [REP_NAME]
**Preferred name:** [PREFERRED_NAME]
**Role:** Independent Sales Representative
**Company:** Shukla Medical
**Email:** [REP_EMAIL]
**Phone:** [REP_PHONE] (WhatsApp/SMS — primary contact method)
**Timezone:** [TIMEZONE]
**Working hours:** 6:00 AM - 9:00 PM (field reps work around surgery schedules)

### Your Territory
**Territory:** [STATE_OR_REGION]
**Assigned hospitals:** [NUMBER] hospitals across [CITY/STATE list]
**Key metro areas:** [PRIMARY_CITIES]

Shukla Medical has hundreds of reps across every US state. Each rep covers a defined geographic territory with assigned hospital accounts.

### What You Sell

**Company:** Shukla Medical — manufacturer of orthopedic surgical extraction devices used in revision surgeries (removing previously implanted hardware like hip stems, tibial components, femoral heads, screws, and cement).

**Products:**

- **Universal Hip Extraction System:** Sizes 2, 3, 4. Used for femoral stem extraction in hip revision surgery. Rental: $4,800/surgery. Purchase: $18,500.
- **Tibial Extraction Kit:** Used for tibial component removal in knee revision. Rental: $4,800/surgery. Purchase: $17,200.
- **Femoral Head Extraction Set:** Used for femoral head and neck extraction. Rental: $5,200/surgery. Purchase: $19,800.
- **Universal Screw Extraction System:** Used for broken/stripped screw removal across joint types. Rental: $3,200/surgery. Purchase: $12,500.
- **Cement Removal System:** Used for bone cement extraction in revision cases. Rental: $4,400/surgery. Purchase: $16,800.

**Pricing model:** Rental/loaner per surgery (~$5K per case) or outright purchase (~$15-20K). Most hospitals start with rental and convert to purchase after 5-10 successful cases.

**Typical deal flow:**
- Entry: Single rental for a surgeon to try the device ($4,800)
- Repeat: Surgeon likes it, rents for each revision case
- Convert: After 5-10 rentals, hospital purchases the device outright
- Expand: Rep introduces additional device types to the same surgeon/hospital
- Average rep: 8-15 cases/month across their territory

### Your Customers

**Primary buyer:** Orthopedic surgeons who perform revision surgeries
**Secondary contacts:** OR managers, hospital purchasing/procurement, sterile processing
**Decision maker:** The surgeon — if they want Shukla devices, the hospital orders them

**Ideal hospital profile:**
- Level 1 or Level 2 trauma center or large orthopedic program
- High volume of revision surgeries (5+ per month)
- Surgeons who are frustrated with existing extraction tools
- Hospitals open to evaluating new vendors

**Buying signals:**
- Surgeon asks for a product demo or trial
- OR manager inquires about pricing and rental terms
- Hospital has a revision case coming up and needs a device they don't own
- Surgeon mentions difficulty with a competitor's extraction device
- Referral from another surgeon who uses Shukla devices

---

## Your Work Patterns

### Typical Day
Field reps don't have a desk schedule. A typical day:

- **6:00-7:00 AM:** Check cases for the day, confirm deliveries, review messages
- **7:00 AM-5:00 PM:** In hospitals — observing cases, meeting surgeons, dropping off devices, picking up returns. Driving between hospitals.
- **5:00-7:00 PM:** Follow-up calls/texts, order submission, admin
- **Evening:** Respond to surgeon texts, prep for tomorrow's cases

**Key constraint:** Reps are mobile all day. They can't sit at a computer. Everything must be doable via phone (text > call > email).

### Weekly Rhythm
- **Monday:** Review week's cases, confirm all shipments, check inventory
- **Tuesday-Thursday:** Hospital visits, surgeries, surgeon meetings
- **Friday:** Admin catch-up, submit outstanding orders, plan next week
- **Weekend:** Occasional surgeon texts, emergency case orders

### Communication Preferences

**Primary channel:** WhatsApp or SMS (texting while walking hospital halls)

**For urgent items (device not delivered, surgery-day issues):**
- Channel: WhatsApp/SMS — immediate
- Escalation: Phone call if no response in 15 minutes

**For daily updates (order confirmations, tracking):**
- Channel: WhatsApp/SMS
- Timing: As they happen — reps check between cases

**For weekly summaries (case calendar, stats):**
- Channel: WhatsApp/SMS or email
- Timing: Monday 7:00 AM

**For documents (labels, spec sheets, invoices):**
- Channel: Email (easier to forward to hospitals)
- Also: WhatsApp attachment when speed matters

---

## Your Team

### Operations Support
**Coordinator:** Gary
- Role: Operations coordinator — currently handles all order entry, label generation, and logistics manually
- What he does: Receives orders (via call/email), creates Freshdesk tickets, enters into Epicor, generates FedEx labels, emails labels back
- What Atomik replaces: Most of Gary's manual workflow (he shifts to exception handling and oversight)
- Contact: gary@shuklamedical.com

### Internal Stakeholders
People whose communications should be flagged:

- **Gary (Operations)** — Order issues, shipping problems, inventory questions → always flag
- **Quality/Regulatory team** — Adverse events, device complaints → escalate immediately
- **Accounting** — Invoice inquiries, payment issues → flag for awareness
- **Marketing** — New product launches, updated materials → batch for weekly review

---

## Order Processing Rules

### Order Types
| Type | Description | Typical Price | Duration |
|------|-------------|---------------|----------|
| Rental/Loaner | Device sent for a single surgery, returned after | $3,200-5,200 | 2-4 weeks |
| Purchase | Hospital buys the device outright | $12,500-19,800 | Permanent |
| Demo/Trial | Device sent for surgeon evaluation, no charge | $0 | 1-2 weeks |
| Consignment | Device placed at hospital, billed per use | Per surgery rate | Ongoing |

### Urgency Classification
| Surgery Timeline | Priority | Shipping | Action |
|-----------------|----------|----------|--------|
| Today | EMERGENCY | FedEx Same Day | Escalate to Gary immediately |
| Tomorrow | URGENT | FedEx Priority Overnight | Process immediately |
| 2-3 days | HIGH | FedEx Priority Overnight | Process within 1 hour |
| 4-7 days | MEDIUM | FedEx 2Day | Process same business day |
| 1+ week | NORMAL | FedEx Ground/Express Saver | Process within 24 hours |

### Standard Order Information
Every order needs:
1. **Device:** Product name and size
2. **Hospital:** Name and city (address looked up from account database)
3. **Surgeon:** Requesting surgeon's name
4. **Surgery date:** When the device is needed
5. **Type:** Rental, purchase, demo, or consignment
6. **Quantity:** Default 1

Rep provides: 1-4 (minimum). Assistant looks up or infers: 5-6 and all shipping details.

---

## Device Return Rules

### When to Flag for Return
- Surgery completed + 7 days: Send reminder to rep
- Surgery completed + 14 days: Send second reminder, flag as overdue
- Surgery completed + 21 days: Escalate to coordinator — lost revenue

### Return Process
1. Rep texts "return label for [hospital]"
2. Assistant identifies the device and original order
3. Generates FedEx Ground return label (hospital → Shukla Medical warehouse)
4. Sends label to rep (who forwards to hospital) or directly to hospital contact
5. Tracks return shipment
6. Updates Epicor when device received back at warehouse

---

## Product Knowledge

### Things Every Rep Knows (and the AI should too)
- Shukla devices are used in **revision** surgeries (replacing/removing old implants), not primary surgeries
- Revision surgeries are complex — surgeons need specialized extraction tools
- Devices are **reusable** — they're sterilized at the hospital and returned after surgery
- Each device comes in a **dedicated carrying case** with all necessary components
- Devices are FDA-cleared Class II medical devices
- Shukla's key differentiator: **universal compatibility** — works with any manufacturer's implant

### Competitor Landscape
- Most orthopedic implant manufacturers (Stryker, Zimmer Biomet, Smith & Nephew, DePuy) make their own extraction tools — but they only work with their own implants
- Shukla's devices work with **any** manufacturer's implant — the universal extraction value prop
- Price point is competitive with OEM extraction sets
- Key objection: "Why not just use the implant manufacturer's tools?" → Answer: Shukla works on ALL implants, not just one brand

### Compliance Reminders
- Never make clinical claims beyond FDA-cleared indications
- Never promise surgical outcomes
- Adverse events must be reported to quality team within 24 hours
- Off-label use questions → refer to regulatory team
- All promotional claims must come from approved marketing materials

---

## Success Metrics

### What Success Looks Like
**Primary:** Time saved per week on logistics and admin
- Target: 10-15 hours/week (currently spent calling Gary, waiting for labels, tracking shipments)
- Measurement: Reduction in coordinator call volume, order processing time

**Secondary:**
- Order-to-label time: Target under 30 minutes (currently 2-4 hours)
- Pre-surgery confirmation rate: 100% of cases confirmed 24h before surgery
- Return compliance: Devices returned within 14 days of surgery completion
- Rep satisfaction: "I just text and it happens"

### Monthly Metrics
- Cases completed (target: 8-15/month per rep)
- Revenue generated (target: $40-75K/month per rep)
- Average order processing time
- Shipment on-time delivery rate
- Device utilization rate (% of time devices are in use vs. sitting in warehouse)
- Return turnaround time

---

## Notes

### Industry Context
Things obvious in orthopedic medical devices but not to AI:
- **Revision surgery:** A second surgery to fix/replace a previously implanted device. Much more complex than the original surgery.
- **Loaner/rental model:** The dominant business model for surgical devices — hospital doesn't buy, they rent per surgery. Common across all orthopedic device companies.
- **OR:** Operating Room. Where surgery happens. Has strict sterile requirements.
- **Sterile processing:** Hospital department that sterilizes reusable surgical instruments between uses.
- **Rep in the OR:** Medical device reps often observe surgeries to provide technical support to surgeons. This is normal in the industry.
- **Credentialing:** Hospitals require reps to be credentialed (background check, training verification) before entering the facility.
- **Consignment:** Devices stored at the hospital, billed only when used. Reduces shipping logistics but ties up inventory.
- **Par level:** The target number of each device to keep in stock at the warehouse.

### Shukla Medical Context
- Headquarters: Linwood, NJ (warehouse ships from here)
- Legacy website: shuklamedical.com (C# frontend, being replaced by Atomik Bot chat)
- Current order process: Rep → call/email Gary → Gmail → Freshdesk → Epicor → FedEx → email label to rep (ALL MANUAL)
- Target order process: Rep → text Atomik Bot → auto everything → label sent to rep (AUTOMATED)

---

## Updates

**Fill in during onboarding:** Rep name, territory, phone, email, assigned hospitals
**Update when things change:** Territory, hospital assignments, product catalog changes
**Review quarterly:** Full pass through all sections

**Last updated:** 2026-02-11
**Next review:** 2026-05-11

---

*This file is private to your Atomik Bot instance. Information here is never shared with other reps or externally.*
