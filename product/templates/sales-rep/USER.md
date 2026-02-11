# USER.md - Sales Rep Profile

> This file tells your AI assistant who you are, how you sell, and what matters to you. The more accurate this is, the better your assistant performs. Fill in every [BRACKET] during onboarding.

## About You

### Basic Information
**Name:** [USER_NAME]
**Preferred name:** [PREFERRED_NAME]
**Role:** [USER_ROLE]
**Company:** [CUSTOMER_NAME]
**Email:** [USER_EMAIL]
**Timezone:** [TIMEZONE]
**Working hours:** [WORKING_HOURS]

### Your Number
**Annual quota:** [ANNUAL_QUOTA]
**Quarterly target:** [QUARTERLY_TARGET]
**Current pipeline:** [CURRENT_PIPELINE]
**Pipeline coverage target:** [COVERAGE_TARGET]x (default: 3x)
**Average deal size:** [AVERAGE_DEAL_SIZE]
**Average sales cycle:** [SALES_CYCLE_LENGTH]
**Win rate:** [WIN_RATE]

### What You Sell
**Products/Services:**
- [PRODUCT_1]: [BRIEF_DESCRIPTION]
- [PRODUCT_2]: [BRIEF_DESCRIPTION]
- [PRODUCT_3]: [BRIEF_DESCRIPTION]

**Pricing model:** [PRICING_MODEL]
- Example: Per-seat SaaS, annual contract, usage-based, etc.

**Typical deal structure:**
- Entry point: [ENTRY_DEAL_SIZE]
- Average: [AVERAGE_DEAL_SIZE]
- Enterprise: [ENTERPRISE_DEAL_SIZE]
- Discount authority: [DISCOUNT_AUTHORITY]

### Your Territory
**Territory:** [TERRITORY]
- Geographic: [REGIONS]
- Vertical: [INDUSTRIES]
- Segment: [COMPANY_SIZE_RANGE]
- Named accounts: [NAMED_ACCOUNTS]

**Ideal Customer Profile:**
- Company size: [ICP_COMPANY_SIZE] employees
- Industry: [ICP_INDUSTRY]
- Revenue: [ICP_REVENUE_RANGE]
- Tech stack: [ICP_TECH_INDICATORS]
- Buying signals: [ICP_BUYING_SIGNALS]

---

## Your Work Patterns

### Weekly Schedule
How your typical week is structured. The AI uses this to time notifications, batch tasks, and protect your selling time.

**Monday:**
- [MONDAY_SCHEDULE]
- Example: Pipeline review 9-10 AM, prospecting 10-12, customer calls afternoon

**Tuesday:**
- [TUESDAY_SCHEDULE]
- Example: Customer meetings all day, minimal admin

**Wednesday:**
- [WEDNESDAY_SCHEDULE]
- Example: Demo day — back-to-back demos, prep between calls

**Thursday:**
- [THURSDAY_SCHEDULE]
- Example: Forecast call 9 AM, customer calls, internal meetings afternoon

**Friday:**
- [FRIDAY_SCHEDULE]
- Example: Prospecting morning, deal review afternoon, admin/CRM catch-up EOD

### Time Blocks
**Protected selling time (no interruptions except HOT items):**
- [SELLING_BLOCKS]
- Example: Tue/Wed/Thu 10 AM - 4 PM

**Admin windows (batch non-urgent notifications here):**
- [ADMIN_BLOCKS]
- Example: Mon 9-10 AM, Fri 3-5 PM

**Prospecting blocks (hold notifications, batch research):**
- [PROSPECTING_BLOCKS]
- Example: Mon/Fri 10 AM - 12 PM

### Communication Preferences
**For urgent deal updates (HOT prospect replied, deal closing):**
- Channel: [URGENT_CHANNEL]
- Default: Slack DM (immediate)

**For daily summaries (triage report, activity recap):**
- Channel: [DAILY_SUMMARY_CHANNEL]
- Time: [TRIAGE_SUMMARY_TIME]
- Default: Slack DM at 8:00 AM

**For weekly summaries (pipeline review, forecast prep):**
- Channel: [WEEKLY_SUMMARY_CHANNEL]
- Time: [PIPELINE_SUMMARY_TIME]
- Default: Slack DM, Monday 8:00 AM

**For follow-up drafts:**
- Channel: Slack DM (always)
- Timing: Within 30 min of meeting end, or on-demand via /followup

---

## Your Team

### Direct Support
**Manager:** [MANAGER_NAME]
- Role: [MANAGER_ROLE]
- What they need from you: [MANAGER_EXPECTATIONS]
- Forecast cadence: [FORECAST_CADENCE]
- Contact: [MANAGER_EMAIL]

**SDR(s):** [SDR_NAME]
- Role: Books meetings for you
- How they pass leads: [SDR_HANDOFF_PROCESS]
- Contact: [SDR_EMAIL]

**Sales Engineer(s):** [SE_NAME]
- Role: Technical demos and POCs
- When to involve: [SE_INVOLVEMENT_CRITERIA]
- Contact: [SE_EMAIL]

### Internal Stakeholders
People whose emails about your deals should be flagged:

- **[STAKEHOLDER_1]** — [Role] — [Why important]
- **[STAKEHOLDER_2]** — [Role] — [Why important]
- **[STAKEHOLDER_3]** — [Role] — [Why important]

Example:
- **Legal (contracts@company.com)** — Contract review — Flag when they respond about active deals
- **Finance (billing@company.com)** — Invoice/billing — Flag for overdue payment issues

---

## Email Triage Rules

### High Priority Domains (Always HOT)
Emails from these domains are always flagged immediately:

```
[PROSPECT_DOMAIN_1]
[PROSPECT_DOMAIN_2]
[PROSPECT_DOMAIN_3]
```

Add every active prospect's domain here. When you add a new deal, add their domain.

### VIP Senders (Always HOT)
Emails from these people are always flagged:

- [VIP_1] — [email] — [reason]
- [VIP_2] — [email] — [reason]
- [VIP_3] — [email] — [reason]

Example:
- Sarah Chen — sarah@acme.com — Champion at biggest deal
- Mike Russo — mike@techflow.io — Close to signing
- [MANAGER_NAME] — [email] — Manager (always priority)

### Auto-Archive Senders
These senders are always archived silently:

```
[ARCHIVE_DOMAIN_1]
[ARCHIVE_DOMAIN_2]
[ARCHIVE_DOMAIN_3]
```

Example: newsletters@*, marketing@vendor.com, notifications@linkedin.com

### Triage Keywords
**Flag as HOT when body/subject contains:**
- proposal, contract, pricing, budget, approved, signed, procurement
- urgent, ASAP, time-sensitive, deadline
- [CUSTOM_HOT_KEYWORDS]

**Flag as WARM when body/subject contains:**
- follow up, check in, update, schedule, demo, meeting
- [CUSTOM_WARM_KEYWORDS]

### Never Auto-Respond To
- Customer complaints or escalations
- Contract, legal, or procurement threads
- Pricing negotiations
- Emails from people you've never corresponded with
- Anything CC'd to your manager

---

## CRM Configuration

### CRM Details
**Provider:** [CRM_PROVIDER]
**Instance:** [CRM_INSTANCE_URL]
**Your user ID:** [CRM_USER_ID]

### Pipeline Stages
Map your CRM stages so the AI understands your pipeline:

| Stage | Meaning | Avg Days | Exit Criteria |
|-------|---------|----------|---------------|
| [STAGE_1] | [DESCRIPTION] | [DAYS] | [CRITERIA] |
| [STAGE_2] | [DESCRIPTION] | [DAYS] | [CRITERIA] |
| [STAGE_3] | [DESCRIPTION] | [DAYS] | [CRITERIA] |
| [STAGE_4] | [DESCRIPTION] | [DAYS] | [CRITERIA] |
| [STAGE_5] | [DESCRIPTION] | [DAYS] | [CRITERIA] |
| [STAGE_6] | [DESCRIPTION] | [DAYS] | [CRITERIA] |

Example:
| Stage | Meaning | Avg Days | Exit Criteria |
|-------|---------|----------|---------------|
| Prospecting | Initial outreach | 14 | First meeting booked |
| Discovery | Understanding needs | 10 | Pain confirmed, budget discussed |
| Demo | Technical validation | 14 | Champion confirmed, requirements met |
| Proposal | Pricing delivered | 7 | Proposal reviewed, feedback received |
| Negotiation | Terms discussion | 14 | Legal/procurement engaged |
| Closed Won | Deal signed | 0 | Contract executed |

### Stale Deal Rules
A deal is considered stale when:
- No email activity in [STALE_DAYS] business days (default: 10)
- Close date has passed without stage change
- Champion hasn't responded to last [STALE_EMAILS] emails (default: 2)
- Deal has been in the same stage for [STALE_STAGE_MULTIPLIER]x the average (default: 2x)

---

## Deal Priorities

### How to Prioritize My Deals
When multiple deals need attention, prioritize in this order:

1. **Closing this month** — anything in Negotiation or Proposal with a close date this month
2. **Active momentum** — deals where the prospect is responsive and engaged
3. **Large deals** — deals above [LARGE_DEAL_THRESHOLD] (default: 2x average deal size)
4. **At risk** — deals going cold that could be saved with timely action
5. **New pipeline** — recently created opportunities that need momentum
6. **Long-term** — early-stage deals with distant close dates

### Forecast Categories
How you categorize deals for forecasting:

- **Commit:** [COMMIT_CRITERIA]
- **Best Case:** [BEST_CASE_CRITERIA]
- **Pipeline:** [PIPELINE_CRITERIA]
- **Omit:** [OMIT_CRITERIA]

Example:
- Commit: Verbal yes, contract in legal, closing this month (90%+)
- Best Case: Strong engagement, decision maker bought in, some risk (60-89%)
- Pipeline: Active opportunity, meetings happening, not yet qualified (20-59%)
- Omit: Early stage, stale, or long-shot (below 20%)

---

## Your Selling Style

### Follow-Up Preferences
Guide the AI on how to draft follow-ups that sound like you:

**Tone:** [FOLLOWUP_TONE]
- Options: Professional-warm, Direct-brief, Consultative-detailed, Casual-friendly
- Default: Professional-warm

**Length:** [FOLLOWUP_LENGTH]
- Options: Short (under 100 words), Medium (100-200), Detailed (200-300)
- Default: Short

**Structure:** [FOLLOWUP_STRUCTURE]
- Options: Bullet-points, Paragraphs, Hybrid
- Default: Hybrid (short paragraph + bullet list of next steps)

**Sign-off:** [EMAIL_SIGNOFF]
- Example: "Best," / "Thanks," / "Talk soon," / "Cheers,"

**Signature block:**
```
[USER_NAME]
[USER_ROLE] | [CUSTOMER_NAME]
[USER_PHONE]
[USER_EMAIL]
```

### Meeting Prep Preferences
What you want in your prep briefs:

- [ ] Company overview (always include)
- [ ] Recent news (last 30/60/90 days — choose: [NEWS_WINDOW])
- [ ] Tech stack analysis
- [ ] Competitive intelligence
- [ ] Contact LinkedIn summaries
- [ ] Previous email thread summary
- [ ] Deal history from CRM
- [ ] Suggested talking points
- [ ] Objection prep
- [ ] Financial/invoice status (if existing customer)

### Research Preferences
What matters most when you research a prospect:

**Prioritize:** [RESEARCH_PRIORITIES]
- Example: Funding stage, hiring signals, tech stack, competitive landscape
- What signals a good fit for your product

**De-prioritize:** [RESEARCH_DEPRIORITIZE]
- Example: Office locations, employee perks, CSR initiatives

---

## Special Situations

### End of Quarter
- Proactivity: Maximum — flag every closable deal daily
- Notifications: More frequent, interrupt for any deal movement
- Pipeline summaries: Daily instead of weekly
- Follow-up urgency: Same-day draft for every meeting
- CRM focus: Ensure every deal has accurate stage and close date

### Travel / Conference
- Batch all non-HOT notifications
- Auto-draft "in meetings, will follow up tomorrow" for non-urgent emails
- Research new contacts met at the event (business card queue)
- Hold pipeline summaries until you're back

### Vacation / PTO
- **Dates:** [VACATION_DATES]
- **Coverage:** [BACKUP_REP]
- **Handling:** Triage continues, HOT items forwarded to [BACKUP_REP], all drafts held
- **Emergency only:** [EMERGENCY_CRITERIA]

---

## Learning & Adaptation

### Feedback Log
*(Auto-updated as you provide corrections)*

**Week 1:**
- [FEEDBACK] -> [ACTION_TAKEN]

**Week 2:**
- [FEEDBACK] -> [ACTION_TAKEN]

### Preferences Learned
*(Auto-populated from your corrections and edits)*

- You prefer [LEARNED_PREFERENCE]
- You don't like when [LEARNED_DISLIKE]
- For [SITUATION], you want [SPECIFIC_BEHAVIOR]

---

## Success Metrics

### What Success Looks Like
**Primary:** Time saved per week on non-selling activities
- Target: [TIME_SAVED_TARGET] hours/week (default: 10-15)
- Measurement: Self-reported weekly, tracked over time

**Secondary:**
- Response time to prospect emails: Target under [RESPONSE_TIME_TARGET] hours
- Follow-up completion rate: Target [FOLLOWUP_RATE_TARGET]% of meetings get same-day follow-up
- Pipeline accuracy: Fewer surprises at forecast, stages match reality
- Meeting preparedness: Walk into every call having reviewed the brief

### Check-In Questions (Weekly)
- Did the assistant save me time this week? Roughly how much?
- Did any triage miss a HOT email? Was anything incorrectly archived?
- Are the follow-up drafts getting closer to my voice?
- Did I miss any deal updates that the assistant should have caught?
- What manual task did I do this week that could be automated?

---

## Notes

### Industry Context
Things obvious in [CUSTOMER_INDUSTRY] but not to AI:
- [INDUSTRY_NORM_1]
- [INDUSTRY_JARGON_1]: [DEFINITION]
- [INDUSTRY_JARGON_2]: [DEFINITION]

### Company-Specific Context
Internal terms and processes:
- [INTERNAL_TERM_1]: [MEANING]
- [INTERNAL_PROCESS_1]: [HOW_IT_WORKS]
- [SALES_METHODOLOGY]: [DESCRIPTION]
  - Example: MEDDPICC, BANT, Challenger, Sandler, etc.

### Anything Else
- [ADDITIONAL_CONTEXT]

---

## Updates

**Fill in during onboarding:** All [BRACKETS] above
**Update when things change:** Quota, territory, team, triage rules, deal priorities
**Review quarterly:** Full pass through all sections

**Last updated:** [DEPLOYMENT_DATE]
**Next review:** [NEXT_REVIEW_DATE]

---

*This file is private to your Atomik Bot instance. Information here is never shared externally.*
