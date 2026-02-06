# OpenClaw Enterprise Solutions
## Business Plan

**Version:** 1.1  
**Date:** February 6, 2026  
**Prepared by:** Gary & AI Strategy Partner  
**Last Updated:** February 6, 2026 — Added competitive pricing research (Intercom, Zendesk, Ada)

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Problem Statement](#problem-statement)
3. [Solution Architecture](#solution-architecture)
4. [Target Market](#target-market)
5. [Competitive Analysis](#competitive-analysis)
6. [Pricing Strategy](#pricing-strategy)
7. [Go-to-Market Strategy](#go-to-market-strategy)
8. [Financial Projections](#financial-projections)
9. [Risk Analysis](#risk-analysis)
10. [Appendix: Market Research](#appendix-market-research)

---

## Executive Summary

**OpenClaw Enterprise Solutions** delivers an AI-powered automation gateway that integrates directly into workplace communication platforms (Slack, Microsoft Teams) and provides intelligent agents capable of controlling browsers, spreadsheets, and email systems on behalf of knowledge workers.

### The Opportunity

Businesses spend an estimated **$4.5 trillion annually** on administrative tasks that could be automated. The average knowledge worker spends **28% of their workweek** on email and **20% on information gathering** — tasks perfectly suited for AI automation.

### Our Solution

A multi-platform AI gateway that:
- Embeds into existing workflows via Slack/Teams
- Executes browser-based tasks (web research, form filling, data extraction)
- Automates Excel/spreadsheet operations (reporting, data transformation)
- Manages email workflows (drafting, sorting, responding to routine inquiries)

### Business Model

Hybrid SaaS model combining:
- Per-seat licensing for platform access
- Usage-based billing for AI task executions
- Enterprise custom deployments with dedicated support

### Funding Requirements

**Seed Round Target:** $500K - $1M
- Product development: 40%
- Sales & marketing: 30%
- Operations & infrastructure: 20%
- Reserve: 10%

### Projected Milestones

| Timeline | Milestone |
|----------|-----------|
| Q2 2026 | MVP launch with Slack integration |
| Q3 2026 | Microsoft Teams integration |
| Q4 2026 | 50 paying customers |
| Q2 2027 | $500K ARR |
| Q4 2027 | Series A readiness |

---

## Problem Statement

### The Hidden Cost of "Grunt Work"

Modern knowledge workers are drowning in repetitive, low-value tasks that consume productive hours:

**Email Management**
- Average professional receives **121 emails/day**
- **2.5 hours daily** spent reading, writing, and responding
- 62% of emails are routine/could be templated

**Data Entry & Spreadsheet Work**
- **60% of finance teams** spend >10 hours/week on manual data entry
- Error rates in manual data entry: **1-4%** (costly in compliance-heavy industries)
- Report generation consumes **40% of analyst time**

**Web Research & Data Gathering**
- Sales reps spend **21% of their day** researching prospects
- Procurement teams manually check **dozens of vendor sites** for pricing
- HR spends **23 hours per hire** on administrative screening tasks

### The Pain Points

| Stakeholder | Pain | Cost |
|-------------|------|------|
| **Individual Contributors** | Burnout from tedious tasks; can't focus on strategic work | Disengagement, turnover |
| **Managers** | Team capacity consumed by admin work | Missed deadlines, hiring pressure |
| **Finance/Operations** | High labor costs for routine processes | 30-50% of department budget |
| **Executives** | Competitive disadvantage vs automated competitors | Market share erosion |

### Why Now?

1. **LLM Capabilities:** GPT-4 class models can now understand complex instructions and context
2. **Browser Automation Maturity:** Playwright/Puppeteer enable reliable web interaction
3. **API Proliferation:** Modern SaaS tools expose rich APIs for integration
4. **Remote Work Normalization:** Digital-first workflows make automation practical
5. **Labor Cost Pressure:** Rising wages make automation ROI more compelling

---

## Solution Architecture

### Platform Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    USER INTERFACE LAYER                      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │    Slack    │  │   Teams     │  │    Web Dashboard    │  │
│  │   Bot/App   │  │   Bot/App   │  │  (Admin & Config)   │  │
│  └──────┬──────┘  └──────┬──────┘  └──────────┬──────────┘  │
└─────────┼────────────────┼────────────────────┼─────────────┘
          │                │                    │
          ▼                ▼                    ▼
┌─────────────────────────────────────────────────────────────┐
│                   OPENCLAW AI GATEWAY                        │
│  ┌─────────────────────────────────────────────────────┐    │
│  │              Natural Language Router                 │    │
│  │         (Intent Classification + Task Planning)      │    │
│  └─────────────────────────┬───────────────────────────┘    │
│                            │                                 │
│  ┌─────────────┬───────────┼───────────┬─────────────┐      │
│  │             │           │           │             │      │
│  ▼             ▼           ▼           ▼             ▼      │
│ ┌───────┐  ┌───────┐  ┌───────┐  ┌───────┐  ┌───────────┐  │
│ │Browser│  │ Excel │  │ Email │  │  API  │  │ Knowledge │  │
│ │ Agent │  │ Agent │  │ Agent │  │ Agent │  │   Base    │  │
│ └───┬───┘  └───┬───┘  └───┬───┘  └───┬───┘  └─────┬─────┘  │
└─────┼──────────┼──────────┼──────────┼────────────┼────────┘
      │          │          │          │            │
      ▼          ▼          ▼          ▼            ▼
┌─────────────────────────────────────────────────────────────┐
│                    EXECUTION LAYER                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │ Chromium │  │ Office   │  │  SMTP/   │  │ External │    │
│  │ Headless │  │   APIs   │  │  IMAP    │  │   APIs   │    │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘    │
└─────────────────────────────────────────────────────────────┘
```

### Core Capabilities

#### 1. Browser Agent
- **Web Research:** Automated competitor analysis, pricing research, lead enrichment
- **Form Automation:** Fill out applications, registrations, routine submissions
- **Data Extraction:** Scrape structured data from websites, portals, dashboards
- **Workflow Automation:** Navigate complex multi-step web processes

#### 2. Excel/Spreadsheet Agent
- **Report Generation:** Create formatted reports from raw data
- **Data Transformation:** Clean, merge, pivot datasets automatically
- **Formula Application:** Apply complex calculations across workbooks
- **Dashboard Updates:** Refresh and distribute recurring reports

#### 3. Email Agent
- **Smart Drafting:** Generate contextual responses based on email history
- **Triage & Routing:** Categorize incoming mail, flag urgent items
- **Follow-up Automation:** Send scheduled reminders and status checks
- **Template Management:** Maintain and apply email templates intelligently

#### 4. API Agent
- **System Integration:** Connect to CRM, ERP, HRIS platforms
- **Data Sync:** Keep systems in sync without manual intervention
- **Trigger Automation:** React to events across connected systems

### Security Architecture

| Layer | Implementation |
|-------|----------------|
| **Authentication** | OAuth 2.0, SAML SSO, API key rotation |
| **Authorization** | Role-based access control (RBAC), per-action permissions |
| **Data Protection** | AES-256 encryption at rest, TLS 1.3 in transit |
| **Audit** | Complete action logging, exportable compliance reports |
| **Isolation** | Per-tenant compute isolation, no cross-customer data leakage |
| **Compliance** | SOC 2 Type II (roadmap), GDPR compliant |

---

## Target Market

### Market Segmentation

#### Primary Target: Mid-Market Companies (100-1,000 employees)

**Why Mid-Market?**
- Large enough to have automation ROI ($100K+ potential annual savings)
- Small enough to lack dedicated automation teams
- Faster procurement cycles than enterprise
- Often use Slack/Teams as primary communication

**Ideal Customer Profile:**
- Revenue: $10M - $500M
- Employees: 100 - 1,000
- Industries: Professional services, financial services, technology, healthcare admin
- Tech stack: Cloud-first, Slack or Teams deployed
- Pain: Scaling operations without proportional headcount

#### Secondary Target: Enterprise Departments (1,000+ employees)

**Entry Strategy:**
- Land in a single department (Finance, HR, Sales Ops)
- Prove ROI with measurable metrics
- Expand to adjacent departments

**Ideal Department Profile:**
- 20-100 person teams
- High volume of repetitive tasks
- Existing frustration with manual processes
- Budget authority at director level

#### Future Target: Small Business (20-100 employees)

**Deferred because:**
- Lower contract values
- Higher churn risk
- Requires self-serve product (later phase)

### Total Addressable Market (TAM)

| Segment | Companies | Avg Contract Value | TAM |
|---------|-----------|-------------------|-----|
| Mid-Market | 200,000 (US) | $24,000/year | $4.8B |
| Enterprise Depts | 50,000 (US) | $60,000/year | $3.0B |
| **Total US TAM** | | | **$7.8B** |
| Global (3x) | | | **$23.4B** |

### Serviceable Obtainable Market (SOM) - Year 1

Conservative target: **0.025% of US mid-market**
- 50 customers × $24,000 ACV = **$1.2M ARR potential**

---

## Competitive Analysis

### Direct Competitors: AI Customer Service & Automation Platforms

#### 1. Intercom Fin AI Agent

| Metric | Details |
|--------|---------|
| **Cost per Resolution** | **$0.99** per resolution |
| **Cost per Seat** | $29/seat/month (Essential) to $139/seat/month (Expert) |
| **Model** | Hybrid: Seat-based platform + per-resolution AI |
| **Enterprise** | Custom pricing, contact sales |
| **Self-Serve** | ✅ Yes |

**Strengths:** Pioneer of per-resolution pricing; strong brand; easy to understand costs
**Weaknesses:** Focused on customer service only; requires seat purchase to access AI

---

#### 2. Zendesk AI

| Metric | Details |
|--------|---------|
| **Cost per Seat** | $19-$169/agent/month (plan dependent) |
| **Cost per Resolution** | **$1.50** (committed) or **$2.00** (pay-as-you-go) |
| **Free Resolutions** | 5-15 per agent/month (varies by plan) |
| **Copilot Add-on** | $50/agent/month |
| **Enterprise Suite** | $169/agent/month + resolution fees |

**Zendesk Plan Tiers:**
| Plan | Price/Agent/Mo | Free ARs/Agent |
|------|----------------|----------------|
| Support Team | $19 | 5 (requires add-on) |
| Suite Team | $55 | 5 |
| Suite Professional | $115 | 10 |
| Suite Enterprise | $169 | 15 |

**Strengths:** Massive market presence; comprehensive support suite; trusted enterprise brand
**Weaknesses:** Complex pricing; resolution costs add up fast; add-ons required for full AI

---

#### 3. Ada Support

| Metric | Details |
|--------|---------|
| **Pricing Model** | Enterprise-only, quote-based |
| **Starting Price** | **$30,000/year** minimum |
| **Median Price** | **$70,001/year** (Vendr marketplace data, 96 deals) |
| **High-Volume** | **$300,000+/year** (~150K tickets/month) |
| **Price Range** | $33,700 - $273,500/year |
| **Contract** | Annual commitment required |

**Strengths:** Powerful enterprise platform; handles massive scale; strong AI capabilities
**Weaknesses:** No transparency; no self-serve; 6-figure commitments; long sales cycles

---

### Competitive Comparison Matrix

| Feature | Intercom Fin | Zendesk AI | Ada Support | **OpenClaw** |
|---------|--------------|------------|-------------|--------------|
| **Entry Price** | $29/mo + $0.99/res | $19/agent/mo | $30K/year | **$0 (Free tier)** |
| **Per Resolution/Task** | $0.99 | $1.50-$2.00 | Quote-based | **$0.25-$0.35** |
| **Per Seat** | $29-139/mo | $19-169/mo | Bundled | **$0-$16/user** |
| **Self-Serve** | ✅ Yes | ✅ Yes | ❌ No | **✅ Yes** |
| **Free Tier** | ❌ No | ❌ No | ❌ No | **✅ Yes** |
| **Browser Automation** | ❌ No | ❌ No | ❌ No | **✅ Yes** |
| **Excel/Spreadsheet** | ❌ No | ❌ No | ❌ No | **✅ Yes** |
| **Email Automation** | Limited | Limited | Limited | **✅ Full** |
| **Slack/Teams Native** | Partial | Partial | Partial | **✅ Primary** |
| **Target Market** | SMB-Enterprise | SMB-Enterprise | Enterprise | **SMB-Enterprise** |
| **Pricing Transparency** | High | Medium | Low | **High** |

---

### Indirect Competitors

| Competitor | Strength | Weakness | Our Advantage |
|------------|----------|----------|---------------|
| **Zapier** | Massive app ecosystem, brand recognition | No AI intelligence, requires manual setup | AI understands intent; no workflow building |
| **UiPath** | Enterprise RPA leader, robust automation | Expensive ($25/mo+), complex, desktop-focused | Chat-native, instant deployment, lower cost |
| **Microsoft Copilot** | Native Office integration, massive distribution | General purpose ($30/user/mo), no deep automation | Purpose-built for task execution, broader reach |
| **Moveworks** | Strong enterprise IT automation | Narrow focus (IT helpdesk), $100K+ ACV | Broader use cases, accessible pricing |

### Competitive Positioning Map

```
                    HIGH INTELLIGENCE
                           │
           Moveworks ●     │     ● OpenClaw (target)
              Ada ●        │
                           │
    NARROW ─────────────────┼─────────────────── BROAD
    USE CASES              │                  USE CASES
                           │
              UiPath ●     │     ● Zapier
           Zendesk ●       │  ● Intercom
                           │
                    LOW INTELLIGENCE
```

### Sustainable Competitive Advantages

1. **Conversational Interface:** Users interact naturally via chat — no training required
2. **Multi-Modal Agents:** Browser + Excel + Email in one platform (competitors are single-mode)
3. **Rapid Deployment:** Minutes to value vs. weeks for traditional RPA
4. **Aggressive Pricing:** 50-75% cheaper than Intercom/Zendesk per resolution
5. **Free Tier:** Only player offering $0 entry point for product-led growth
6. **Transparency:** No hidden costs, no "contact sales" — builds trust

---

## Pricing Strategy

### Research Summary

Based on competitive analysis, the market supports multiple pricing models:

| Model | Examples | Pros | Cons |
|-------|----------|------|------|
| **Per Seat** | Slack ($8.75/user), Teams | Predictable revenue | Limits adoption, seat shelfware |
| **Per Resolution/Task** | Intercom ($0.99/resolution) | Aligned with value | Revenue volatility |
| **Per Automation** | Zapier ($19.99+ /mo for tasks) | Clear unit economics | Complex to predict costs |
| **Credit-Based** | Voiceflow ($60/mo + credits) | Flexible | Confusing for buyers |
| **Enterprise Custom** | Moveworks, UiPath Enterprise | High ACV | Long sales cycles |

### Recommended Pricing Model: Hybrid Tiered

Combines seat-based access with usage-based execution — captures value at scale while ensuring predictable base revenue.

---

### Pricing Tiers

#### 🌱 Starter — $0/month
*For teams evaluating the platform*

| Feature | Limit |
|---------|-------|
| Users | 3 |
| AI Task Executions | 100/month |
| Integrations | Slack OR Teams |
| Browser Agent | ✓ |
| Email Agent | — |
| Excel Agent | — |
| Support | Community |

**Purpose:** Low-friction entry point for product-led growth

---

#### 🚀 Professional — $299/month
*For growing teams ready to automate*

| Feature | Limit |
|---------|-------|
| Users | 10 |
| AI Task Executions | 1,000/month |
| Overage Rate | $0.35/task |
| Integrations | Slack + Teams |
| Browser Agent | ✓ |
| Email Agent | ✓ |
| Excel Agent | ✓ |
| Support | Email (48hr SLA) |
| Analytics | Basic dashboard |

**Target:** Departments with clear automation needs and budget approval

---

#### 🏢 Business — $799/month
*For scaling organizations*

| Feature | Limit |
|---------|-------|
| Users | 50 |
| AI Task Executions | 5,000/month |
| Overage Rate | $0.25/task |
| Integrations | All + Custom APIs |
| All Agents | ✓ |
| Support | Priority (24hr SLA) |
| Analytics | Advanced + Exports |
| SSO | ✓ |
| Admin Controls | ✓ |
| Custom Workflows | Up to 10 |

**Target:** Multi-department deployments, compliance-conscious organizations

---

#### 🏛️ Enterprise — Custom Pricing
*For organization-wide transformation*

| Feature | Details |
|---------|---------|
| Users | Unlimited |
| AI Task Executions | Volume-based pricing |
| Dedicated Infrastructure | Optional |
| Support | Named CSM + 4hr SLA |
| Security | SOC 2 report, custom audits |
| Compliance | HIPAA BAA available |
| SLA | 99.9% uptime guarantee |
| Professional Services | Implementation support |

**Target ACV:** $50,000 - $250,000
**Sales Motion:** Direct sales, 60-90 day cycle

---

### Pricing Rationale

| Element | Justification |
|---------|---------------|
| **$299 Pro entry** | Above "toy" pricing, signals business value; below $500 director approval threshold |
| **$0.25-0.35/task** | **65-75% cheaper than Intercom ($0.99)** and **75-85% cheaper than Zendesk ($1.50-$2.00)** — aggressive market entry |
| **50 users at Business** | Captures department-level deployments |
| **Usage caps** | Prevents abuse, creates expansion revenue |
| **Free tier** | **Only player with $0 entry** — Intercom, Zendesk, Ada all require payment to start |
| **Enterprise at $15K+** | Undercuts Ada's $30K minimum by 50% while maintaining healthy margins |

### Revenue Mix Target (Steady State)

- **Starter:** 0% revenue (growth engine)
- **Professional:** 20% revenue
- **Business:** 40% revenue
- **Enterprise:** 40% revenue

---

## Go-to-Market Strategy

### Phase 1: Foundation (Q1-Q2 2026)

**Objective:** Validate product-market fit with design partners

| Activity | Details |
|----------|---------|
| **Design Partners** | Recruit 5-10 mid-market companies for free beta |
| **Use Case Focus** | Narrow to 3 high-impact workflows (e.g., expense reporting, lead research, email triage) |
| **Feedback Loop** | Weekly calls, rapid iteration |
| **Success Metrics** | 3+ companies willing to pay at beta end |

**Channels:**
- Founder network / warm intros
- LinkedIn outreach to operations leaders
- Slack community engagement (RevOps, Finance Ops groups)

---

### Phase 2: Launch (Q3-Q4 2026)

**Objective:** Acquire first 50 paying customers

| Activity | Details |
|----------|---------|
| **Product Hunt Launch** | Build waitlist, create launch buzz |
| **Content Marketing** | "State of Office Automation" report, use case guides |
| **SEO/SEM** | Target "Slack automation," "AI for Excel," "email automation" |
| **Partnerships** | Slack App Directory listing, Teams AppSource |
| **Outbound Sales** | 1 SDR focused on mid-market |

**Target Metrics:**
- 500 Starter signups
- 50 Professional/Business conversions
- $150K ARR

---

### Phase 3: Scale (2027)

**Objective:** Reach $1M+ ARR, prepare for Series A

| Activity | Details |
|----------|---------|
| **Sales Team** | Hire 2 additional AEs, 1 SDR |
| **Enterprise Motion** | Target 5-10 enterprise logos |
| **Channel Partners** | MSPs, IT consultancies, system integrators |
| **Product Expansion** | Additional agents (CRM, calendar, project management) |
| **Geographic** | UK/EU expansion |

---

### Marketing Positioning

**Tagline Options:**
- "Your AI team member that actually does the work"
- "From chat to done"
- "The grunt work ends here"

**Key Messages:**
1. **For Operators:** "Automate hours of daily busywork without learning to code"
2. **For Executives:** "Get more output from your team without more headcount"
3. **For IT:** "Enterprise-ready AI that works within your security perimeter"

---

### Sales Playbook Summary

| Stage | Owner | Activities | Tools |
|-------|-------|-----------|-------|
| **Awareness** | Marketing | Content, SEO, social, events | HubSpot, LinkedIn |
| **Interest** | Marketing + SDR | Demo requests, inbound qualification | Calendly, Slack |
| **Evaluation** | AE | Discovery calls, custom demos, pilot setup | Zoom, Loom |
| **Decision** | AE | Proposal, negotiation, security review | PandaDoc, Vanta |
| **Onboarding** | CS | Implementation, training, success planning | Custom portal |

---

## Financial Projections

### Year 1 Projections (Conservative)

| Metric | Q1 | Q2 | Q3 | Q4 | Total |
|--------|-----|-----|-----|-----|-------|
| **New Customers** | 0 | 5 | 15 | 30 | 50 |
| **Churned** | 0 | 0 | 1 | 2 | 3 |
| **Ending Customers** | 0 | 5 | 19 | 47 | 47 |
| **MRR** | $0 | $2K | $8K | $22K | $22K |
| **ARR (end)** | $0 | $24K | $96K | $264K | $264K |

*Assumes average ACV of $6,000 (mix of Pro/Business)*

### Year 2 Projections

| Metric | Year 2 |
|--------|--------|
| **New Customers** | 150 |
| **Ending Customers** | 180 |
| **Average ACV** | $12,000 |
| **ARR (end)** | $2.16M |

### Unit Economics Target

| Metric | Target | Notes |
|--------|--------|-------|
| **CAC** | <$3,000 | Blended across channels |
| **LTV** | >$15,000 | 3+ year average lifetime |
| **LTV:CAC** | >5:1 | Healthy SaaS benchmark |
| **Gross Margin** | >70% | After AI/compute costs |
| **Payback Period** | <12 months | |

### Cost Structure (Year 1)

| Category | Annual Budget | % of Total |
|----------|---------------|------------|
| **Engineering** | $300K | 40% |
| **Sales & Marketing** | $225K | 30% |
| **Infrastructure** | $75K | 10% |
| **G&A** | $75K | 10% |
| **Reserve** | $75K | 10% |
| **Total** | $750K | 100% |

---

## Risk Analysis

### Risk Matrix

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| **LLM Cost Increases** | Medium | High | Multi-model support, negotiated API agreements, on-prem option |
| **Security Breach** | Low | Critical | SOC 2 compliance, penetration testing, bug bounty |
| **Platform Risk (Slack/Teams)** | Medium | High | Multi-platform strategy, web app fallback |
| **Competition from Giants** | High | Medium | Speed, specialization, customer intimacy |
| **Slow Enterprise Sales** | High | Medium | Focus on mid-market, product-led growth |
| **AI Reliability Issues** | Medium | High | Human-in-the-loop options, confidence thresholds |

### Contingency Plans

**If customer acquisition is slower than projected:**
- Double down on free tier growth
- Offer extended pilots
- Explore agency/consultant partnerships

**If enterprise sales stall:**
- Shift focus to pure SMB play
- Build self-serve capabilities faster
- Consider white-label partnership model

---

## Appendix: Market Research

### Pricing Benchmarks (February 2026)

*Research conducted via Brave Search API and direct page fetches on February 6, 2026*

#### AI Customer Service Platforms (Direct Competitors)

| Company | Model | Entry Price | Per Resolution | Enterprise |
|---------|-------|-------------|----------------|------------|
| **Intercom Fin** | Seat + Resolution | $29/seat/mo | **$0.99** | Custom |
| **Zendesk AI** | Seat + Resolution | $19/agent/mo | **$1.50-$2.00** | $169/agent/mo + fees |
| **Ada Support** | Annual Contract | $30K/year | Quote-based | $70K-$300K+/year |

#### Detailed Competitor Pricing

**Intercom Fin AI Agent** (Source: fin.ai/pricing, intercom.com)
- Resolution-based: $0.99 per resolution
- Requires seat on Essential ($29/mo), Advanced, or Expert plan
- Works with Zendesk/Salesforce at $0.99/resolution with no platform fees
- All plans include Fin AI Agent access

**Zendesk AI** (Source: getmacha.com, eesel.ai analysis)
- Suite Professional: $115/agent/month (most popular)
- Suite Enterprise: $169/agent/month
- Automated Resolutions: $1.50 (committed) or $2.00 (pay-as-you-go)
- Free ARs included: 5-15 per agent/month depending on plan
- Copilot add-on: $50/agent/month extra
- Suite + Copilot bundle: $155-$209/agent/month

**Ada Support** (Source: Salesforce AppExchange, Vendr marketplace, Reddit)
- Minimum: $30,000/year (Salesforce AppExchange listing)
- Median actual price: $70,001/year (Vendr data, 96 purchases)
- Range: $33,700 - $273,500/year
- High-volume example: $300K+/year for ~150K tickets/month
- No public pricing page; sales-only quotes
- Annual contracts required

#### Automation Platforms (Indirect Competitors)

| Company | Model | Pricing |
|---------|-------|---------|
| **Zapier** | Tasks + tier | Free - $69/mo (Team), Enterprise custom |
| **UiPath** | Per robot/user | $25/mo basic, Enterprise custom |
| **Make (Integromat)** | Operations | $9 - $299/mo |

#### Enterprise AI Assistants

| Company | Model | Pricing |
|---------|-------|---------|
| **Moveworks** | Enterprise custom | Est. $100K-500K+ ACV |
| **Microsoft Copilot** | Per seat | $30/user/month |
| **Google Duet AI** | Per seat | $30/user/month |

### Key Insights from Research

1. **Per-resolution pricing is the standard** — Intercom ($0.99) and Zendesk ($1.50-$2.00) have established clear benchmarks

2. **$0.99 is the magic number** — Intercom set psychological anchor; we can undercut at $0.25-$0.50 and win on price

3. **No free tiers exist** — Major gap in market; all competitors require payment to start

4. **Ada proves enterprise appetite** — Companies pay $70K-$300K/year for AI automation; market is validated

5. **Complexity creates frustration** — Zendesk's add-on model and Ada's opacity are common complaints; transparency wins

6. **Seat + usage hybrid dominates** — Pure seat-based is declining; usage alignment is expected

### Research Sources

| Source | URL | Data Retrieved |
|--------|-----|----------------|
| Intercom Pricing | fin.ai/pricing | $0.99/resolution confirmed |
| Zendesk Breakdown | getmacha.com | Full tier analysis |
| Ada Pricing Analysis | eesel.ai/blog/ada-cx-pricing | Market data compilation |
| Vendr Marketplace | vendr.com/marketplace/ada | 96 deal price range |
| Salesforce AppExchange | appexchange.salesforce.com | $30K minimum |

---

## Document Control

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-02-06 | Gary + AI Partner | Initial draft |
| 1.1 | 2026-02-06 | Gary + AI Partner | Added live competitive research: Intercom ($0.99/res), Zendesk ($1.50-$2.00/res), Ada ($30K-$300K/yr). Updated competitive analysis matrix and pricing rationale. |

---

*This document is confidential and intended for internal strategic planning purposes.*
