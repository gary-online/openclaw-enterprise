# Design Partner Program

> **Status:** Phase 1 - Recruiting first 3-5 partners
> **Goal:** Validate product-market fit before building multi-tenant platform

## Program Overview

A **design partner** is an early customer who receives:
- Free or heavily discounted OpenClaw deployment
- White-glove support and customization
- Direct influence on product roadmap
- Early access to new features

In exchange, we need:
- Weekly feedback calls (30 min)
- Honest critique of what works and what doesn't
- Permission to use them as a case study (if successful)
- Patience with bugs and rough edges

**Why we're doing this:** Rather than build a full multi-tenant platform before having customers, we're deploying individual cloud VMs for each design partner. This lets us learn what actually works, iterate quickly, and get to revenue faster.

## Ideal Design Partner Profile

### Company Size
- **20-100 employees** (small enough to move fast, large enough to have real problems)
- Decision maker is accessible (founder, VP, or department head)
- Technical enough to handle some rough edges

### Use Case Clarity
Must have **specific, recurring pain points** that AI automation can solve:

**Strong Use Cases:**
- ✅ "We spend 10 hours/week triaging customer emails"
- ✅ "We manually research 50 leads per week for outreach"
- ✅ "We generate the same 5 reports every Monday"
- ✅ "We chase down missing data in spreadsheets constantly"

**Weak Use Cases:**
- ❌ "We want to explore AI" (too vague)
- ❌ "We might use it for something eventually" (no urgency)
- ❌ "We need AGI to replace our whole team" (unrealistic)

### Industry Fit
Best initial targets:
1. **Professional Services:** Consulting, law, accounting (lots of research and report generation)
2. **Real Estate:** Lead qualification, property research, client communication
3. **Recruiting:** Candidate sourcing, resume screening, outreach
4. **Sales Teams:** Lead enrichment, CRM data entry, follow-up automation
5. **Customer Success:** Ticket triage, response drafting, customer research

### Budget & Timeline
- Can commit to 8-12 week pilot period
- Willing to pay $500-1000/month after beta (shows real commitment)
- Has budget authority (not "I'll have to ask my boss")

## What Design Partners Get

### 1. Custom OpenClaw Deployment
- **Dedicated cloud VM** (Digital Ocean or AWS)
- **4GB RAM, 2 vCPU** (scales up if needed)
- **Your own workspace** (fully customized for your use case)
- **Secure access** via custom subdomain (e.g., acmecorp.openclaw.io)
- **99% uptime SLA** (not quite enterprise, but reliable)

### 2. White-Glove Support
- **Kickoff call** (1-2 hours): Understand your workflows, customize workspace
- **Weekly check-ins** (30 min): What's working, what's not, what to improve
- **Slack/Discord access:** Direct line to founders for urgent issues
- **Custom agent development:** We'll build agents specific to your needs
- **Integration setup:** We'll help configure Slack, email, Google Sheets, etc.

### 3. Product Influence
- **Vote on roadmap:** Your feedback directly shapes what we build next
- **Early access:** New features launch to design partners first
- **Custom features:** Small features/tweaks we'll build for you
- **Case study opportunity:** If successful, featured on our website (if you approve)

### 4. Pricing
- **Weeks 1-8:** Free beta (you provide feedback)
- **Weeks 9-12:** $500/month early adopter pricing (50% off standard)
- **After pilot:** Graduate to standard pricing or migrate to platform when ready

## What We Need From You

### Time Commitment
- **Week 1:** 2 hours for kickoff and setup
- **Weeks 2-12:** 30 min weekly check-in call
- **Ongoing:** ~1 hour/week using and testing OpenClaw
- **Total:** ~3 hours/week for 12 weeks

### Feedback Requirements
We need honest answers to:
- What did you try to use it for this week?
- What worked well?
- What failed or frustrated you?
- What features are missing?
- Would you pay for this? How much?
- Would you recommend this to others?

### Technical Requirements
- Able to provide API keys (Claude, email credentials, Slack tokens, etc.)
- Willing to grant OpenClaw access to relevant systems (email, Slack, Google Sheets)
- Can test integrations and report issues clearly

### Marketing Cooperation (Optional)
- Permission to mention your company as a customer (name only)
- Testimonial quote if satisfied (after pilot period)
- Full case study if results are exceptional (includes metrics, process, outcomes)

## Technical Setup

### Infrastructure (We Handle This)
Each design partner gets:

```
Cloud VM Specs:
- Provider: Digital Ocean or AWS (depends on region/needs)
- Size: 4GB RAM, 2 vCPU, 50GB SSD
- OS: Ubuntu Server 22.04 LTS
- OpenClaw: Installed as npm package (`npm i -g openclaw`)
- Networking: Dedicated subdomain, HTTPS via Let's Encrypt
- Backup: Daily snapshots for disaster recovery
- Monitoring: Uptime checks, error alerts

Cost to us: ~$20-40/month per customer
```

### Workspace Customization (We Do Together)
During onboarding, we'll customize:

1. **AGENTS.md:** Define agents for your use cases
   - Example: EmailTriageAgent, LeadResearchAgent, ReportGeneratorAgent

2. **SOUL.md:** Set communication style
   - Formal vs casual, brief vs detailed, proactive vs reactive

3. **IDENTITY.md:** Define the AI's role
   - Executive assistant, sales analyst, support coordinator, etc.

4. **TOOLS.md:** Configure integrations
   - Email (IMAP/SMTP), Slack/Teams, Google Sheets, custom APIs

5. **USER.md:** Add context about you/your team
   - Priorities, projects, preferences, important contacts

### Access & Security
- **Subdomain:** yourcompany.openclaw.io (or custom domain if you prefer)
- **Authentication:** SSH key-based access for CLI, or web UI with OAuth
- **Data isolation:** Your VM only has your data, completely isolated from others
- **Credentials:** You provide API keys, we store encrypted at rest
- **Compliance:** SOC 2 Type II in progress (available Phase 2)

## Onboarding Process

### Week 0: Kickoff
1. **Introductory call** (30 min)
   - Learn about your company and workflows
   - Identify 2-3 specific use cases to start with
   - Set expectations for beta (bugs expected, high communication needed)

2. **Technical prerequisites check**
   - Confirm you can provide API keys (Claude API, email, etc.)
   - Confirm integrations needed (Slack, Google, etc.)
   - Schedule full onboarding call

### Week 1: Deployment & Configuration
1. **We deploy your VM** (30 min)
   - Run `deploy-design-partner.sh yourcompany you@company.com`
   - Provision cloud infrastructure
   - Install OpenClaw and dependencies

2. **Customization session** (1-2 hours, screen share)
   - Collaborate on editing AGENTS.md, SOUL.md, etc.
   - Set up integrations (add tokens, test connections)
   - Define first agent (usually email or Slack)

3. **Initial testing** (you do this)
   - Try the first use case
   - Report any issues immediately
   - We fix blockers within 24 hours

### Weeks 2-4: Active Usage & Iteration
- **Weekly calls:** What worked, what didn't, what to improve
- **Quick fixes:** We patch bugs and make small tweaks between calls
- **Agent expansion:** Add new agents as you get comfortable
- **Usage target:** 3+ interactions per week (if less, we discuss why)

### Weeks 5-8: Refinement & Scale
- **Optimize workflows:** Make agents more efficient based on learnings
- **Add complexity:** Multi-step automations, agent coordination
- **Team expansion:** Onboard additional users (if applicable)
- **Value assessment:** Are you getting ROI? What would you pay?

### Weeks 9-12: Graduation Decision
- **Start billing:** $500/month early adopter rate
- **Evaluate fit:** Is this solving real problems?
- **Migration planning:** Prepare for eventual platform migration (Phase 2)
- **Case study:** If successful, document the wins

## Success Metrics

### For You (Design Partner)
- **Time saved:** 5+ hours per week on manual tasks
- **Quality improved:** More consistent, fewer errors
- **Scale unlocked:** Able to handle more volume with same team
- **ROI clear:** Value is >3x the cost

### For Us (OpenClaw)
- **Engagement:** Design partner uses OpenClaw 3+ times per week
- **Feedback quality:** Specific, actionable insights on what to build
- **Willingness to pay:** Would pay $500+ after beta period
- **Referrability:** Would recommend to others in their network

### Red Flags (Reasons to Part Ways)
- Low engagement (<1x per week usage)
- Vague feedback ("it's fine" or "not sure")
- Unrealistic expectations (wants AGI, wants 100% accuracy)
- Can't provide needed credentials or access
- No clear pain point being solved

## Pricing & Graduation Path

### Phase 1a: Free Beta (Weeks 1-8)
- **Price:** $0/month
- **Commitment:** Weekly feedback calls, honest critique
- **Support:** White-glove, high-touch

### Phase 1b: Early Adopter (Weeks 9-12)
- **Price:** $500/month (50% off standard $1000/month)
- **Commitment:** Continued feedback, optional case study
- **Support:** Weekly check-ins, priority bug fixes

### Phase 2: Standard Pricing (After Week 12)
- **Option A:** Stay on dedicated VM at $1000/month
- **Option B:** Migrate to multi-tenant platform at $299-799/month (when available)
- **Option C:** Churn (we learn from why it didn't work)

### Volume Discounts (If You Love It)
- Refer another design partner: 1 month free
- Become a case study: 3 months at 50% off
- Multi-team deployment: Custom enterprise pricing

## How to Apply

### Application Form (Email to gary@openclaw.io)
```
Subject: Design Partner Application - [Your Company]

Company: [Name]
Size: [Number of employees]
Your Role: [Title]
Website: [URL]

Primary Use Case:
[Describe the specific problem you want to solve - be specific about time spent, frequency, pain level]

Secondary Use Cases (if any):
[Other potential uses]

Why now?
[What's driving the urgency? Why can't this wait 6 months?]

Technical Environment:
- Email: [ ] Gmail [ ] Outlook [ ] Other: ___
- Chat: [ ] Slack [ ] Teams [ ] Other: ___
- CRM: [ ] Salesforce [ ] HubSpot [ ] Other: ___
- Other tools: [List key tools you'd want integrated]

Budget:
- Can you pay $500-1000/month after a successful pilot? [ ] Yes [ ] No [ ] Depends
- Who has budget authority? [You / Your boss / Someone else]

Availability:
- Can you commit to weekly 30-min calls for 12 weeks? [ ] Yes [ ] No
- Best day/time for weekly calls: [Day/time]

How did you hear about OpenClaw?
[Referral / LinkedIn / Twitter / Other]
```

### Selection Process
1. **We review applications** within 3 business days
2. **Introductory call** if it looks like a fit (30 min)
3. **Decision:** Accept as design partner or politely decline
4. **Onboarding kickoff** within 1 week of acceptance

### Selection Criteria (Priority Order)
1. **Clear, urgent pain point** (most important)
2. **Decision maker engaged** (not delegated to junior person)
3. **Realistic expectations** (wants automation, not AGI)
4. **Budget to pay after pilot** (shows it's a real priority)
5. **Referral or warm intro** (higher trust, better fit)

## Current Design Partners

### Slots Available
- **Total slots:** 5 (Phase 1)
- **Filled:** 0
- **In pipeline:** 0
- **Available:** 5

We're intentionally limiting to 5 design partners so we can provide high-quality support and learn deeply from each deployment.

### Target Timeline
- **Week 1-2:** Recruit design partners (outreach, applications, calls)
- **Week 3-4:** Deploy first 2 design partners
- **Week 5-8:** Deploy remaining 3 design partners
- **Week 9-12:** All 5 in active usage, collecting feedback
- **Week 13+:** Use learnings to build multi-tenant platform

## FAQ

**Q: What if it doesn't work for my use case?**
A: That's valuable feedback. We'll work with you for at least 4 weeks to try to make it work, but if it's genuinely not a fit, no hard feelings. You don't pay for the beta period.

**Q: Can I customize everything myself?**
A: Yes, eventually. During the pilot, we'll help with customizations so we can learn what's intuitive vs confusing. Over time, we'll make it fully self-serve.

**Q: What happens to my data if I churn?**
A: We'll provide an export of your workspace configuration and any logs/data. Your VM will be decommissioned after 30 days (we keep one snapshot for 90 days as backup).

**Q: Is this secure enough for sensitive data?**
A: For beta, we recommend starting with non-sensitive use cases. Full SOC 2 compliance is coming in Phase 2. Each design partner gets their own isolated VM.

**Q: What if I need a feature you don't have?**
A: Tell us. If it's valuable to multiple design partners, we'll prioritize it. If it's specific to you but relatively simple, we might build it as a custom extension.

**Q: Can I sign an NDA?**
A: Yes, we can sign a mutual NDA if needed.

**Q: How is this different from hiring a contractor to build automation?**
A: Cost and speed. A contractor might charge $10K-50K and take 2-3 months. We'll have you up and running in 1 week for free during beta, then $500-1000/month ongoing.

## Contact

**Program Lead:** Gary (Founder)
**Email:** gary@openclaw.io
**Response Time:** <24 hours for design partner inquiries

Ready to apply? Email us with the application form above.

---

**Note:** This program is active during Phase 1 only. Once we launch the multi-tenant platform (Phase 2), we'll transition to self-serve signup. Design partners will get early migration and discounted pricing.
