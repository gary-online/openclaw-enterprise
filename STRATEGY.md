# Atomik Bot — Unified Strategy

> **Last consolidated:** 2026-02-08
> **Source documents:** 8 planning and strategy files consolidated
> **Current Phase:** Phase 0 (Personal VM) — Operational and ready for Phase 1

---

## Executive Summary

**Atomik Bot** is an AI-powered automation platform that delivers customizable AI agents to knowledge workers through a unique **Workspace Framework**. Unlike generic AI assistants or rigid automation tools, we provide fully customizable workspaces where customers define their own agents, personality, tools, and business logic in version-controlled markdown files.

### The Opportunity

- **Market Size:** $7.8B TAM (US mid-market AI automation)
- **Unique Approach:** Phased validation before platform build (bootstrap → design partners → multi-tenant SaaS)
- **Core Differentiator:** Workspace Framework (AGENTS.md, SOUL.md, IDENTITY.md, TOOLS.md, USER.md)
- **Competitive Advantage:** 65-75% cheaper than Intercom/Zendesk, only player with $0 free tier and full customization

### Current Status

- **Phase:** 0 Complete (Personal VM operational)
- **Revenue:** $0 MRR
- **Next Milestone:** Recruit 3-5 design partners (Weeks 2-4)
- **Infrastructure:** openclaw-vm deployed, Phase 0 validated
- **Go-to-Market:** Design partner program documented, deployment automation built

---

## Vision & Mission

### Vision
Become the de facto platform for AI-powered business automation by making intelligent automation accessible, customizable, and trustworthy for mid-market companies.

### Mission
Empower knowledge workers to reclaim 10+ hours per week from repetitive tasks by providing AI agents that understand their specific business context, integrate with their tools, and work transparently within their workflows.

### Strategic Intent
- **Phase 0-1 (2026 Q1-Q2):** Validate product-market fit with 3-10 design partners paying $500-1,500/month
- **Phase 2 (2026 Q3-Q4):** Build multi-tenant platform and scale to 20-50 customers ($150K-300K ARR)
- **Phase 3 (2027):** Scale to $1M+ ARR and achieve Series A readiness

---

## Strategic Pillars

### 1. Customer-Driven Validation Before Scale
- **Deploy first, automate later:** Manual VM deployments for design partners teach us what customers actually need
- **Revenue before platform:** Get to $10K-$15K MRR before investing in Kubernetes infrastructure
- **Learn by doing:** Each design partner deployment refines our understanding of must-have vs. nice-to-have features

### 2. The Workspace Framework as Core Differentiator
- **Not just AI automation:** Every customer gets a fully customizable workspace defining their AI's behavior
- **Version-controlled business logic:** Customers own and edit their agents, personality, and tools in markdown files
- **Transparent and portable:** No black-box AI — everything is inspectable, version-controlled, and customer-owned
- **High switching costs:** Deep customization creates strong lock-in once customers invest in their workspace

### 3. Aggressive Pricing and Transparency
- **Only free tier in market:** $0 Starter plan vs. competitors requiring payment upfront
- **65-75% cheaper per task:** $0.25-0.35/task vs. Intercom ($0.99) and Zendesk ($1.50-2.00)
- **No "contact sales" opacity:** Public pricing, self-serve plans, clear value proposition
- **Bootstrap-friendly:** Low-cost design partner deployments (~$24/mo) enable capital-efficient validation

### 4. Pragmatic Technology Choices
- **Phase 0:** Personal KVM VM (free, isolated, learning environment)
- **Phase 1:** One cloud VM per customer (fast deployment, deep customization, customer isolation)
- **Phase 2:** Multi-tenant Kubernetes (only after 8-10 customers prove demand)
- **No premature optimization:** Build infrastructure only when customer demand justifies it

### 5. White-Glove to Self-Serve Evolution
- **Phase 1:** Manual deployments, customization sessions, weekly check-ins (learn what works)
- **Phase 2:** Self-serve signup with template library (productize learnings)
- **Phase 3:** Professional services upsell for advanced customization (monetize expertise)

---

## Phase Roadmap

### Phase 0: Foundation (Q1 2026) — ✅ COMPLETE

**Status:** Personal assistant operational on openclaw-vm

**Objectives:**
- Validate workspace framework works for personal use
- Build deployment automation and documentation
- Create design partner program materials
- Prepare for customer acquisition

**Success Criteria:**
- ✅ Personal assistant saves 2+ hours/day
- ✅ Workspace framework validated (AGENTS.md, SOUL.md, IDENTITY.md, TOOLS.md, USER.md)
- ✅ Can demonstrate 5+ different use cases
- ✅ Deployment scripts and docs ready for Phase 1
- ✅ Design partner program documented

**Key Achievements:**
- VM rebuilt and operational (Ubuntu 25.10 + Tailscale + OpenClaw via npm)
- Workspace framework implemented and tested
- `deploy-design-partner.sh` automation script created
- `customize-workspace.sh` for workspace templating
- All security hardening applied (UFW, fail2ban, systemd sandboxing, SSH hardening)
- Design partner program and outreach templates ready

**Infrastructure:**
- **Compute:** KVM VM on debian host (free)
- **Network:** Tailscale VPN (secure remote access)
- **Runtime:** Node.js 22+ with OpenClaw npm package
- **Storage:** Local workspace + git sync
- **Cost:** $0/month

---

### Phase 1: Design Partners (Q1-Q2 2026) — ACTIVE

**Timeline:** Weeks 2-12 (February-April 2026)

**Objective:** Validate product-market fit with 3-10 paying customers

#### Phase 1a: Recruitment (Weeks 2-4)
**Target:** Identify and recruit 3-5 design partners

**Activities:**
- Outreach to warm network (20+ prospects identified)
- LinkedIn targeted outreach to operations leaders
- Cold email to mid-market companies (if needed)
- Qualification calls and application review

**Success Criteria:**
- [ ] 3-5 design partners recruited
- [ ] Each has clear pain point (10+ hours/week on manual tasks)
- [ ] Budget authority confirmed ($500-1,500/month after pilot)
- [ ] Commitment to weekly 30-min feedback calls

**Ideal Design Partner Profile:**
- Company size: 20-100 employees
- Industries: Professional services, real estate, recruiting, sales teams, customer success
- Pain points: Email triage, lead research, report generation, data entry
- Tech stack: Uses Slack/Teams, email, spreadsheets
- Decision maker engaged (founder, VP, director-level)

#### Phase 1b: Manual Deployments (Weeks 5-8)
**Target:** Deploy dedicated VMs for 3-5 customers

**Activities:**
- Run `deploy-design-partner.sh` for each customer
- Customization sessions (2 hours each) to configure workspace
- Integration setup (email, Slack, Google Sheets, etc.)
- Training sessions (1 hour) on how to use OpenClaw
- Weekly feedback calls (30 min)

**Infrastructure:**
- Cloud provider: Digital Ocean or AWS
- VM size: 2 vCPU, 4GB RAM, 50GB SSD
- OS: Ubuntu 22.04 LTS
- Deployment: Automated via bash script
- Cost: ~$24/month per customer

**Success Criteria:**
- [ ] All 3-5 partners have working deployments
- [ ] Each partner uses OpenClaw 3+ times per week
- [ ] 95%+ uptime across all deployments
- [ ] At least 2 partners report "substantial value" (5+ hours saved/week)

#### Phase 1c: Learn & Iterate (Weeks 9-12)
**Target:** Convert to paying customers and refine product

**Activities:**
- Start charging $500/month (early adopter pricing)
- Weekly feedback calls to identify must-have features
- Prioritize feature development based on multi-partner requests
- Document ROI case studies
- Plan for platform architecture

**Success Criteria:**
- [ ] 60%+ convert to paying (2+ of 3 customers)
- [ ] $1,000-2,500/month recurring revenue
- [ ] NPS 50+
- [ ] Clear consensus on top 3 use cases
- [ ] Feature roadmap prioritized by customer demand
- [ ] At least 1 customer willing to be a reference

**Revenue Model:**
- Weeks 1-8: Free beta (validation phase)
- Weeks 9-12: $500/month early adopter rate
- Future: Migrate to platform pricing or stay on dedicated VM at $1,000/month

**Decision Point (Week 12):** Build platform if we have 2+ paying customers, clear product direction, and confidence in scaling to 20+ customers.

---

### Phase 2: Multi-Tenant Platform (Q3-Q4 2026) — FUTURE

**Timeline:** Weeks 13-24 (June-December 2026)

**Objective:** Build scalable SaaS platform to serve 20-50+ customers

#### Phase 2a: Platform Architecture (Weeks 13-18)
**Build:**
- Multi-tenant PostgreSQL database (tenant isolation)
- Kubernetes cluster deployment (GKE/EKS)
- Self-serve signup and onboarding flow
- Stripe billing integration (automated invoicing, usage metering)
- Web dashboard (usage analytics, integration management, team controls)
- Admin monitoring (Prometheus + Grafana)

**Technology Stack:**
- Orchestration: Kubernetes (GKE or EKS)
- Database: Managed PostgreSQL (RDS/Cloud SQL)
- Caching: Redis for sessions/queues
- Frontend: Next.js web UI
- Auth: OAuth 2.0 (Auth0 or custom)
- Billing: Stripe (subscriptions + usage-based)
- Monitoring: Prometheus + Grafana
- Logging: FluentD + ElasticSearch

**Success Criteria:**
- [ ] Self-serve signup working end-to-end
- [ ] Platform handles 10+ concurrent tenants without issues
- [ ] Billing integration functional in production
- [ ] Can onboard new customer in <5 minutes (zero manual work)

#### Phase 2b: Migration (Weeks 19-20)
**Migrate design partners from VMs to platform**

**Activities:**
- Communicate migration plan 2 weeks in advance
- Build data migration scripts (workspace configs, credentials, task history)
- Test migration on staging environment
- Execute per-customer migrations (2-4 hours each)
- Monitor for issues in first 48 hours

**Success Criteria:**
- [ ] All design partners migrated successfully
- [ ] Zero data loss during migration
- [ ] All integrations working on new platform
- [ ] Partners satisfied with migration (NPS 7+)
- [ ] Old VMs decommissioned (cost savings)

#### Phase 2c: Self-Serve Launch (Weeks 21-24)
**Open to public, acquire 20-50 customers**

**Activities:**
- Launch marketing site (openclaw.ai)
- Product Hunt launch
- Content marketing (blog posts, case studies, use case guides)
- SEO/SEM campaigns
- Slack App Directory / Teams AppSource listings
- Referral program (1 month free for referrals)

**Success Criteria:**
- [ ] 20-50 paying customers
- [ ] $20K-50K MRR
- [ ] 10%+ trial-to-paid conversion rate
- [ ] <5% monthly churn
- [ ] Positive unit economics (LTV > 3x CAC)
- [ ] Platform uptime 99.5%+

**Infrastructure Cost:**
- Baseline: ~$300/month (control plane + 3 nodes)
- Marginal: ~$5/customer (efficient resource sharing)
- Break-even: ~3 customers vs. Phase 1 approach
- Optimal: 50+ customers (~$10/customer all-in cost)

---

### Phase 3: Scale (2027) — LONG-TERM

**Objective:** Reach $1M+ ARR and Series A readiness

**Activities:**
- Hire sales team (2 AEs, 2 SDRs)
- Enterprise motion (5-10 enterprise logos)
- Channel partners (MSPs, IT consultancies)
- Product expansion (additional agents: CRM, calendar, project management)
- Geographic expansion (UK/EU)
- SOC 2 Type II compliance
- HIPAA BAA for healthcare customers

**Target Metrics:**
- 100+ paying customers
- $100K+ MRR ($1.2M ARR)
- $15K average ACV (mix of Pro/Business/Enterprise)
- <5% monthly churn
- NPS 50+
- 3x YoY growth

**Funding:** Series A ($3M-$5M) to fund:
- Sales team expansion
- Enterprise features (SOC 2, HIPAA, on-prem)
- Geographic expansion
- Product development velocity

---

## Business Model

### Pricing Strategy

#### Hybrid Tiered Model
Combines seat-based access with usage-based execution to capture value at scale while ensuring predictable revenue.

**Competitive Benchmark:**
- Intercom Fin: $0.99/resolution
- Zendesk AI: $1.50-2.00/resolution
- Ada Support: $30K-300K/year (enterprise only)
- **OpenClaw:** $0.25-0.35/task (65-75% cheaper)

#### Pricing Tiers (Phase 2+)

##### 🌱 Starter — $0/month
*For teams evaluating the platform*
- **Users:** 3
- **AI Task Executions:** 100/month
- **Integrations:** Slack OR Teams
- **Agents:** Browser Agent only
- **Support:** Community

**Purpose:** Product-led growth engine, only free tier in market

---

##### 🚀 Professional — $299/month
*For growing teams ready to automate*
- **Users:** 10
- **AI Task Executions:** 1,000/month
- **Overage Rate:** $0.35/task
- **Integrations:** Slack + Teams
- **Agents:** Browser + Email + Excel
- **Support:** Email (48hr SLA)
- **Analytics:** Basic dashboard

**Target:** Departments with clear automation needs and budget approval

---

##### 🏢 Business — $799/month
*For scaling organizations*
- **Users:** 50
- **AI Task Executions:** 5,000/month
- **Overage Rate:** $0.25/task
- **Integrations:** All + Custom APIs
- **Agents:** All agents
- **Support:** Priority (24hr SLA)
- **Analytics:** Advanced + Exports
- **Features:** SSO, Admin Controls, Custom Workflows (up to 10)

**Target:** Multi-department deployments, compliance-conscious organizations

---

##### 🏛️ Enterprise — Custom Pricing
*For organization-wide transformation*
- **Users:** Unlimited
- **AI Task Executions:** Volume-based pricing
- **Support:** Named CSM + 4hr SLA
- **Features:** Dedicated infrastructure (optional), SOC 2 report, HIPAA BAA, 99.9% SLA
- **Professional Services:** Implementation support

**Target ACV:** $50,000-$250,000
**Sales Motion:** Direct sales, 60-90 day cycle

---

#### Pricing Rationale
- **$299 Pro entry:** Above "toy" pricing, below $500 director approval threshold
- **$0.25-0.35/task:** 65-75% cheaper than Intercom/Zendesk (aggressive market entry)
- **Free tier:** Only player with $0 entry (Intercom, Zendesk, Ada all require payment)
- **Enterprise at $50K+:** Undercuts Ada's $30K minimum by offering more value

#### Revenue Mix Target (Steady State)
- **Starter:** 0% revenue (growth engine)
- **Professional:** 20% revenue
- **Business:** 40% revenue
- **Enterprise:** 40% revenue

---

### Go-to-Market Strategy

#### Phase 1: Design Partner Validation (Q1-Q2 2026)
**Channels:**
- Founder network / warm intros
- LinkedIn outreach to operations leaders
- Slack community engagement (RevOps, Finance Ops groups)
- Product demos at local SaaS meetups

**Pricing:**
- Free: Weeks 1-8 (beta)
- $500/month: Weeks 9-12 (early adopter)
- $1,000/month: After pilot (or migrate to platform)

**Target Metrics:**
- 3-5 design partners recruited
- $1,000-2,500 MRR by end Q1
- $5,000-10,000 MRR by end Q2
- 80%+ retention
- Documented ROI case studies

---

#### Phase 2: Self-Serve Launch (Q3-Q4 2026)
**Channels:**
- Product Hunt launch (build waitlist)
- Content marketing ("State of Office Automation" report, use case guides)
- SEO/SEM (target keywords: "Slack automation," "AI for Excel," "email automation")
- Partnerships (Slack App Directory, Teams AppSource)
- Outbound sales (1 SDR hired after seed funding)
- Customer stories (design partners as case studies and video testimonials)

**Target Metrics:**
- 200-500 Starter signups
- 20-50 Professional/Business conversions
- $150K-300K ARR
- <$3,000 CAC (blended)
- 10%+ trial-to-paid conversion
- <5% monthly churn

---

#### Phase 3: Scale (2027)
**Channels:**
- Sales team expansion (2 AEs, 2 SDRs)
- Enterprise motion (5-10 enterprise logos)
- Channel partners (MSPs, IT consultancies, system integrators)
- Geographic expansion (UK/EU)
- Product expansion (new agents: CRM, calendar, project management)

**Target Metrics:**
- $1M+ ARR
- 100+ paying customers
- $15K average ACV
- <$3,000 CAC
- LTV > $15,000 (3+ year lifetime)
- LTV:CAC > 5:1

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

**Differentiation:**
- **vs. ChatGPT/Claude:** Not just conversations — integrated automation that runs on schedule
- **vs. Zapier/Make:** Intelligent agents, not rigid workflows
- **vs. GitHub Copilot:** Works across all business processes, not just code
- **vs. Enterprise AI (Moveworks):** Accessible pricing ($500/mo vs. $100K+/year), faster deployment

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
- Revenue: $10M-$500M
- Employees: 100-1,000
- Industries: Professional services, financial services, technology, healthcare admin
- Tech stack: Cloud-first, Slack or Teams deployed
- Pain: Scaling operations without proportional headcount

---

#### Secondary Target: Enterprise Departments (1,000+ employees)

**Entry Strategy:**
- Land in single department (Finance, HR, Sales Ops)
- Prove ROI with measurable metrics
- Expand to adjacent departments

**Ideal Department Profile:**
- 20-100 person teams
- High volume of repetitive tasks
- Existing frustration with manual processes
- Budget authority at director level

---

#### Future Target: Small Business (20-100 employees)

**Deferred because:**
- Lower contract values
- Higher churn risk
- Requires self-serve product (later phase)

---

### Total Addressable Market

| Segment | Companies (US) | Avg Contract Value | TAM |
|---------|---------------|-------------------|-----|
| Mid-Market | 200,000 | $24,000/year | $4.8B |
| Enterprise Depts | 50,000 | $60,000/year | $3.0B |
| **Total US TAM** | | | **$7.8B** |
| **Global (3x)** | | | **$23.4B** |

**Serviceable Obtainable Market (Year 1):**
Conservative target: 0.025% of US mid-market
- 50 customers × $24,000 ACV = **$1.2M ARR potential**

---

## Competitive Analysis

### Direct Competitors: AI Customer Service & Automation Platforms

#### 1. Intercom Fin AI Agent
- **Cost per Resolution:** $0.99/resolution
- **Cost per Seat:** $29-139/seat/month
- **Model:** Hybrid (seat-based + per-resolution)
- **Self-Serve:** ✅ Yes
- **Strengths:** Pioneer of per-resolution pricing, strong brand
- **Weaknesses:** Customer service only, requires seat purchase to access AI

---

#### 2. Zendesk AI
- **Cost per Seat:** $19-169/agent/month
- **Cost per Resolution:** $1.50 (committed) or $2.00 (pay-as-you-go)
- **Free Resolutions:** 5-15/agent/month depending on plan
- **Strengths:** Massive market presence, trusted enterprise brand
- **Weaknesses:** Complex pricing, resolution costs add up fast, add-ons required for full AI

---

#### 3. Ada Support
- **Pricing Model:** Enterprise-only, quote-based
- **Starting Price:** $30,000/year minimum
- **Median Price:** $70,001/year (Vendr data, 96 deals)
- **High-Volume:** $300,000+/year
- **Strengths:** Powerful enterprise platform, handles massive scale
- **Weaknesses:** No transparency, no self-serve, 6-figure commitments, long sales cycles

---

### Indirect Competitors

| Competitor | Strength | Weakness | Our Advantage |
|------------|----------|----------|---------------|
| **Zapier** | Massive app ecosystem, brand recognition | No AI intelligence, requires manual setup | AI understands intent; no workflow building |
| **UiPath** | Enterprise RPA leader, robust automation | Expensive ($25/mo+), complex, desktop-focused | Chat-native, instant deployment, lower cost |
| **Microsoft Copilot** | Native Office integration, massive distribution | General purpose ($30/user/mo), no deep automation | Purpose-built for task execution, broader reach |
| **Moveworks** | Strong enterprise IT automation | Narrow focus (IT helpdesk), $100K+ ACV | Broader use cases, accessible pricing |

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
| **Customizable AI Personality** | ❌ No | ❌ No | ❌ No | **✅ Full control** |
| **Version Controlled Config** | ❌ No | ❌ No | ❌ No | **✅ Git-based** |
| **Pricing Transparency** | High | Medium | Low | **High** |

---

### Sustainable Competitive Advantages

1. **Workspace Framework:** Version-controlled, customizable AI personality and agents (no competitor offers this)
2. **Multi-Modal Agents:** Browser + Excel + Email in one platform (competitors are single-mode)
3. **Conversational Interface:** Users interact naturally via chat — no training required
4. **Rapid Deployment:** Minutes to value vs. weeks for traditional RPA
5. **Aggressive Pricing:** 65-75% cheaper than Intercom/Zendesk per task
6. **Free Tier:** Only player offering $0 entry point for product-led growth
7. **Transparency:** No hidden costs, no "contact sales" — builds trust

---

## Technical Strategy

### Workspace Framework (Core Differentiator)

Every customer gets a **customizable workspace** — a set of configuration files that define how their AI behaves:

```
customer-workspace/
├── AGENTS.md      → Define custom agents (EmailTriageAgent, ResearchAgent, etc.)
├── SOUL.md        → AI personality and communication style
├── IDENTITY.md    → Role, boundaries, and permissions
├── TOOLS.md       → Available integrations (email, Slack, Google Sheets)
└── USER.md        → Context about the customer and their priorities
```

**Key Benefits:**
- **Not generic ChatGPT:** Fully customized for specific business
- **Not rigid automation:** Intelligent agents that adapt
- **Not a black box:** Transparent, version-controlled configuration
- **Not vendor lock-in:** Workspace is portable across deployments
- **High switching costs:** Deep customization creates strong retention

---

### Three-Phase Architecture Evolution

#### Phase 0: Personal Development
- **Infrastructure:** KVM VM on owned hardware (free)
- **Runtime:** Node.js 22+ with OpenClaw npm package
- **Network:** Tailscale VPN (secure remote access)
- **Storage:** Local workspace + git sync
- **Purpose:** Learning, experimentation, proof-of-concept
- **Cost:** $0/month

---

#### Phase 1: One VM Per Customer
- **Infrastructure:** Digital Ocean or AWS cloud VMs
- **VM Size:** 2 vCPU, 4GB RAM, 50GB SSD
- **OS:** Ubuntu 22.04 LTS
- **Deployment:** Automated via `deploy-design-partner.sh`
- **Purpose:** Customer validation, deep customization, isolation
- **Cost:** ~$24/month per customer
- **Advantages:**
  - Customer isolation (dedicated resources, no data mixing)
  - Simple debugging (easy SSH and troubleshooting)
  - Fast deployment (script handles 90% of setup)
  - Flexible hosting (Digital Ocean or AWS)
  - Learn requirements from real customers

---

#### Phase 2: Multi-Tenant Kubernetes
- **Infrastructure:** Kubernetes cluster (GKE, EKS, or AKS)
- **Orchestration:** Namespace per customer, pod isolation
- **Database:** Managed PostgreSQL (multi-tenant metadata)
- **Caching:** Managed Redis (sessions/queues)
- **Monitoring:** Prometheus + Grafana
- **Logging:** FluentD + ElasticSearch
- **Purpose:** Scale to 100+ customers efficiently
- **Cost:** ~$300/month baseline + ~$5/customer marginal
- **Advantages:**
  - True scale (serve 100s-1000s of customers)
  - Resource efficiency (bin-packing, auto-scaling)
  - Operational excellence (centralized monitoring, logging, updates)
  - High availability (pod auto-restart, multi-zone deployment)
  - Automated onboarding (API-driven provisioning)

**Migration Trigger:** When we have 8-10 customers and 2-3 in sales pipeline, start Phase 2 migration.

---

### Security Architecture

#### Phase 0 (Personal VM)
- Tailscale VPN (encrypted access)
- KVM isolation (protect host system)
- UFW firewall (SSH from Tailscale only)
- SSH hardening (key-only, MaxAuthTries 3)
- fail2ban (brute-force protection)
- systemd sandboxing (ProtectSystem, NoNewPrivileges)
- Audit logging (monitor credential access)

---

#### Phase 1 (Design Partners)
- Cloud firewall (UFW: ports 22, 443, 80 only)
- SSH hardening (key-only, no root, MaxAuthTries 3)
- fail2ban (brute-force protection)
- VM isolation (per-customer dedicated VM)
- systemd sandboxing (hardened service unit)
- Customer-owned credentials (we never see their API keys)

---

#### Phase 2 (Kubernetes Platform)
- Cloud load balancer + WAF (DDoS protection)
- Ingress TLS termination (end-to-end encryption)
- Network policies (namespace isolation)
- RBAC + Service Accounts (least-privilege access)
- Secrets management (Vault integration)
- Pod Security Policies (prevent privilege escalation)
- Runtime security (Falco for anomaly detection)
- SOC 2 Type II compliance (roadmap)

---

## Financial Projections

### Year 1 Projections (Phased Approach)

| Metric | Q1 | Q2 | Q3 | Q4 | Total |
|--------|-----|-----|-----|-----|-------|
| **Phase** | 0 + 1 (Design) | 1 (Design) | 2 (Self-Serve) | 2 (Self-Serve) | - |
| **New Customers** | 3 | 7 | 10 | 27 | 47 |
| **Churned** | 0 | 0 | 1 | 2 | 3 |
| **Ending Customers** | 3 | 10 | 19 | 44 | 44 |
| **MRR** | $3K | $10K | $15K | $25K | $25K |
| **ARR (end)** | $36K | $120K | $180K | $300K | $300K |

**Key Assumptions:**
- Q1: 3 design partners at $1,000/month average (manual deployments)
- Q2: Expand to 10 design partners at $1,000/month average
- Q3: Launch self-serve platform, add 10 customers at $500/month average
- Q4: Scale to 44 total customers at $568/month average
- Average ACV at year end: $6,800

---

### Year 2 Projections

| Metric | Year 2 |
|--------|--------|
| **New Customers** | 150 |
| **Ending Customers** | 180 |
| **Average ACV** | $12,000 |
| **ARR (end)** | $2.16M |

---

### Unit Economics Target

| Metric | Target | Notes |
|--------|--------|-------|
| **CAC** | <$3,000 | Blended across channels |
| **LTV** | >$15,000 | 3+ year average lifetime |
| **LTV:CAC** | >5:1 | Healthy SaaS benchmark |
| **Gross Margin** | >70% | After AI/compute costs |
| **Payback Period** | <12 months | |

---

### Funding Strategy

#### Bootstrap Phase (Phase 0-1): $0-$50K
**Sources:**
- Personal funds for living expenses
- Consulting/contract work revenue to cover gaps
- Design partner revenue ($3K-$15K/month by June)

**Uses:**
- API costs (GPT-4, infrastructure): $500-1,000/month
- Basic tooling (Slack, GitHub, hosting): $200/month
- Living expenses (if consulting revenue insufficient): Variable

**Key Principle:** Design partner revenue should cover operational costs by Q2 2026.

---

#### Pre-Seed/Seed Round (Phase 2): $500K-$1M
**Timing:** Raise in Q2 2026 AFTER proving demand with 5-10 paying design partners

**Why Investors Will Care:**
- $10K-$15K MRR from real customers (not friends/family)
- Proven willingness to pay
- Clear unit economics from design partner cohort
- Customer testimonials and ROI case studies
- Founder has "skin in the game" (bootstrapped to validation)

**Uses:**
| Category | Amount | % of Total |
|----------|--------|------------|
| **Engineering** (2 engineers) | $300K | 40% |
| **Sales & Marketing** (1 SDR + marketing tools) | $225K | 30% |
| **Infrastructure** (AWS, security, compliance) | $75K | 10% |
| **G&A** (legal, accounting, tools) | $75K | 10% |
| **Reserve/Contingency** | $75K | 10% |
| **Total** | $750K | 100% |

**Runway:** 18 months with $750K (assumes $42K/month burn)
**Revenue Offset:** Design partner revenue ($10K-$15K/month) extends runway by 4-6 months

---

#### Series A (Phase 3+): $3M-$5M
**Timing:** Late 2027 AFTER reaching $1M ARR

**Uses:**
- Sales team expansion (5-8 AEs + SDRs)
- Product expansion (new agents, integrations)
- Enterprise features (SOC 2, HIPAA, on-prem)
- Geographic expansion (EU, APAC)

---

## Open Questions & Unresolved Decisions

### Product Direction
1. **Which agents should we prioritize?** (Will be answered by design partner feedback in Phase 1)
   - Hypothesis: Email triage, lead research, report generation are most valuable
   - Need: Real usage data from 3-5 customers to validate

2. **Should we build mobile apps?** (Deferred to Phase 3)
   - Current: Web UI + CLI access sufficient for design partners
   - Future: Mobile app if customers request it

3. **How much AI autonomy vs. human-in-the-loop?** (TBD from Phase 1 learnings)
   - Current: Default to human approval for high-risk actions
   - Future: Confidence thresholds for autonomous execution

---

### Pricing Model
1. **Seat-based vs. usage-based balance?** (Testing in Phase 1)
   - Design partners on flat-rate pricing ($500/month)
   - Platform will use hybrid model (seat + usage overage)
   - Need: Data on actual usage patterns to set caps

2. **Professional services pricing?** (Phase 2 decision)
   - Hypothesis: $5K-20K for custom workspace design consulting
   - Need: Validate demand in Phase 1

---

### Go-to-Market
1. **Which industries to focus on?** (Phase 1 will reveal)
   - Hypothesis: Professional services, real estate, recruiting
   - Need: Design partner data to validate best fit

2. **Self-serve vs. sales-assisted motion?** (Phase 2 decision)
   - Current: White-glove for design partners
   - Future: Self-serve for <$5K ACV, sales-assisted for >$5K ACV

3. **International expansion timing?** (Phase 3+)
   - Current: US-only (easier compliance, language, support)
   - Future: UK/EU after US product-market fit proven

---

### Technical Architecture
1. **Build vs. buy for integrations?** (Ongoing)
   - Current: Build core integrations (email, Slack, Google Sheets)
   - Future: Integration marketplace for long-tail connectors

2. **Multi-region deployment?** (Phase 3+)
   - Current: Single region (US-East or US-West)
   - Future: Multi-region for latency and data residency

3. **On-premises deployment?** (Enterprise Phase 3+)
   - Current: Cloud-only
   - Future: On-prem option for large enterprise deals

---

### Business Model
1. **Marketplace for workspace templates?** (Phase 3+)
   - Idea: Customers sell pre-built agent templates, we take 20% commission
   - Need: Validate demand and willingness to pay

2. **API access for developers?** (Phase 3+)
   - Idea: $0.01/request for programmatic access
   - Need: Validate developer interest

---

## Risk Register

### High-Priority Risks

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| **Can't recruit design partners** | Medium | High | Start with Phase 0 validation; use personal usage as proof; leverage warm network |
| **Partners don't convert to paid** | Medium | High | Set clear expectations upfront; demonstrate ROI weekly; qualify budget authority before onboarding |
| **LLM cost increases** | Medium | High | Multi-model support; negotiate API agreements; consider on-prem option for large customers |
| **Security breach** | Low | Critical | SOC 2 compliance roadmap; penetration testing; bug bounty program; customer data isolation in Phase 1 |

---

### Medium-Priority Risks

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| **Platform build takes too long** | High | Medium | Ship MVP platform; add features iteratively; don't over-engineer |
| **High churn after launch** | Medium | High | Focus on onboarding and activation (first success in 24hr); NPS tracking; proactive customer success |
| **Can't acquire customers at scale** | Medium | High | Start with warm network; build case studies; invest in content marketing; referral program |
| **Competition from giants (Microsoft, Google)** | High | Medium | Speed and specialization; customer intimacy; niche positioning |
| **AI reliability issues** | Medium | High | Human-in-the-loop options; confidence thresholds; error logging and rapid fixes |

---

### Low-Priority Risks

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| **Platform risk (Slack/Teams changes API)** | Medium | Medium | Multi-platform strategy; web app fallback; maintain good relations with platform teams |
| **Slow enterprise sales** | High | Medium | Focus on mid-market; product-led growth; avoid enterprise-only strategy |
| **Regulatory compliance challenges** | Low | Medium | SOC 2 Type II in Phase 2; HIPAA BAA in Phase 3; consult legal early |

---

### Contingency Plans

**If customer acquisition is slower than projected:**
- Double down on free tier growth
- Offer extended pilots (12 weeks instead of 8)
- Explore agency/consultant partnerships
- Lower pricing temporarily

**If enterprise sales stall:**
- Shift focus to pure SMB play
- Build self-serve capabilities faster
- Consider white-label partnership model

**If platform migration is too complex:**
- Keep Phase 1 VMs running longer
- Hybrid approach (new customers on platform, existing on VMs)
- Gradual migration over 6-12 months

---

## Action Items & Next Steps

### Immediate (This Week - Phase 0 Complete)
- [x] VM rebuilt and operational
- [x] Personal assistant validated
- [x] Workspace framework tested
- [x] Deployment automation created
- [x] Design partner program documented
- [ ] Consolidate strategy documents (this file)

### Next 2 Weeks (Phase 1a Start)
- [ ] Identify 20+ design partner prospects from warm network
- [ ] Prioritize top 10 by pain point fit
- [ ] Draft personalized outreach messages
- [ ] Send first 5-10 outreach emails
- [ ] Schedule intro calls
- [ ] Test deployment script with dummy customer

### Weeks 3-8 (Phase 1b)
- [ ] Deploy first design partner
- [ ] Onboarding call and customization session
- [ ] First weekly check-in
- [ ] Deploy design partners 2-5
- [ ] Iterate based on feedback
- [ ] Start building feature priority matrix

### Weeks 9-12 (Phase 1c)
- [ ] Start charging ($500/month)
- [ ] Collect payment from 60%+ of partners
- [ ] Document ROI case studies
- [ ] Build product roadmap from feedback
- [ ] Make Phase 2 go/no-go decision

### Q3 2026 (If Phase 2 approved)
- [ ] Raise pre-seed/seed round ($500K-$1M)
- [ ] Hire 1-2 engineers
- [ ] Build Kubernetes infrastructure
- [ ] Implement multi-tenant database
- [ ] Build self-serve signup flow
- [ ] Integrate Stripe billing

---

## Appendix: Consolidated Sources

This strategy document consolidates information from the following source documents:

1. **Business_Plan.md** (v1.2, 2026-02-07)
   - Contributed: Market analysis, competitive pricing research, financial projections, TAM/SAM/SOM
   - Key data: $7.8B TAM, Intercom ($0.99/task), Zendesk ($1.50-2.00/task), Ada ($30K-300K/year)

2. **docs/ROADMAP.md** (2026-02-07)
   - Contributed: Detailed phase-by-phase implementation plan, week-by-week tasks, technical deployment steps
   - Key insight: Pragmatic phased approach (deploy first, automate later)

3. **DESIGN_PARTNER_PROGRAM.md** (2026-02-07)
   - Contributed: Design partner ideal profile, onboarding process, success metrics, pricing structure
   - Key programs: 8-week free beta, $500/month early adopter pricing, white-glove support

4. **WORKSPACE_FRAMEWORK.md** (2026-02-07)
   - Contributed: Core product differentiator explanation, competitive positioning, customization approach
   - Key concept: Version-controlled workspace files (AGENTS.md, SOUL.md, IDENTITY.md, TOOLS.md, USER.md)

5. **README.md** (2026-02-07)
   - Contributed: Current status, repository structure, technology stack evolution, quick start guides
   - Key status: Phase 0 complete, ready for Phase 1

6. **docs/ARCHITECTURE.md** (2026-02-07)
   - Contributed: Three-phase architecture evolution, security model, infrastructure diagrams, cost analysis
   - Key decision: KVM VM → Cloud VMs → Kubernetes progression

7. **design-partners/prospects.md** (template file)
   - Contributed: Prospect tracking framework, qualification checklist, ideal customer profile
   - Key framework: Outreach funnel metrics, conversion tracking

8. **design-partners/outreach-templates.md** (template file)
   - Contributed: Proven email/LinkedIn templates, objection handling, call scripts
   - Key assets: Warm intro templates, cold email templates, application form

---

## Document Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-02-08 | Initial consolidation of 8 planning documents into unified strategy |

---

**Status:** Phase 0 Complete — Ready for Phase 1 (Design Partner Recruitment)
**Owner:** Gary (Founder)
**Next Review:** End of Phase 1 (April 2026) to update based on design partner learnings
