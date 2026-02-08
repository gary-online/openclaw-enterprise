# [BRAND_NAME] - AI Automation Platform

> **Powered by OpenClaw** | Starting with personal assistant, scaling to enterprise

---

## Overview

**[BRAND_NAME]** is a commercial AI automation platform that helps businesses automate repetitive workflows through customizable AI agents. Unlike generic AI assistants, [BRAND_NAME] provides a complete workspace framework that lets each customer define their own agents, personality, and business logic.

**The Core Differentiator:** Our workspace framework (AGENTS.md, SOUL.md, IDENTITY.md, TOOLS.md, USER.md) turns AI from a one-size-fits-all chatbot into a fully customizable automation system tailored to your specific business.

**Technology Stack:** Built on OpenClaw (open-source automation engine) + proprietary workspace framework + managed infrastructure + white-glove service.

---

## Current Status: Phase 0

**Where we are:** Personal assistant operational, preparing for design partner recruitment

| Metric | Status |
|--------|--------|
| **Phase** | Phase 0: Personal Infrastructure |
| **Customers** | 0 (Gary's personal assistant) |
| **Revenue** | $0 MRR |
| **Next Milestone** | Recruit 3-5 design partners (Weeks 2-4) |
| **Infrastructure** | ✅ VM rebuilt and operational (openclaw-vm @ <TAILSCALE-IP-VM>) |

**Recent events:**
- ✅ VM rebuilt successfully (Ubuntu 25.10 + Tailscale + OpenClaw via npm)
- ✅ Personal assistant operational (Phase 0 complete)
- Strategic pivot: Pragmatic hybrid approach (personal → design partners → platform)
- Created comprehensive workspace framework as product differentiator
- Developed design partner program for customer validation
- Built deployment automation for quick customer onboarding
- **Ready for Phase 1:** Design partner recruitment

---

## The Pragmatic Hybrid Approach

Rather than building a full multi-tenant SaaS platform before having customers, we're taking a phased approach:

### Phase 0: Personal Assistant (Week 1) ✅ **COMPLETE**
- **Goal:** Get Gary's personal assistant working
- **Infrastructure:** Local VM + Node.js/OpenClaw + Tailscale
- **Learning:** Validate the workspace framework works
- **Output:** Functional personal assistant + deployment documentation
- **Status:** OpenClaw operational on openclaw-vm (<TAILSCALE-IP-VM>)

### Phase 1: Design Partners (Weeks 2-12)
- **Goal:** Validate product-market fit with 3-5 real customers
- **Infrastructure:** One cloud VM per customer (Digital Ocean/AWS)
- **Pricing:** Free beta (weeks 1-8), then $500/month
- **Learning:** What works, what doesn't, what features matter
- **Output:** Proven use cases + customer testimonials + clear product direction

### Phase 2: Multi-Tenant Platform (Weeks 13-24)
- **Goal:** Build scalable SaaS platform
- **Infrastructure:** Kubernetes + multi-tenant database + self-serve signup
- **Pricing:** $299-799/month based on tier
- **Learning:** Scaling challenges, platform requirements
- **Output:** Production platform serving 20-50+ customers

**Why this approach?**
- ✅ Get to revenue in weeks, not months
- ✅ Learn what customers actually want before building platform
- ✅ De-risk the enterprise vision with real validation
- ✅ Bootstrap to seed funding instead of raising pre-revenue

---

## What Makes [BRAND_NAME] Different

### The Workspace Framework

Every customer gets a **customizable workspace** - a set of configuration files that define how their AI behaves:

```
customer-workspace/
├── AGENTS.md      → Define custom agents (EmailTriageAgent, ResearchAgent, etc.)
├── SOUL.md        → AI personality and communication style
├── IDENTITY.md    → Role, boundaries, and permissions
├── TOOLS.md       → Available integrations (email, Slack, Google Sheets)
└── USER.md        → Context about the customer and their priorities
```

**This means:**
- Not generic ChatGPT - fully customized for your business
- Not rigid automation - intelligent agents that adapt
- Not a black box - transparent, version-controlled configuration
- Not vendor lock-in - workspace is portable across deployments

See [WORKSPACE_FRAMEWORK.md](WORKSPACE_FRAMEWORK.md) for details.

### Competitive Positioning

| Feature | [BRAND_NAME] | GitHub Copilot | Cursor | Zapier | Enterprise AI |
|---------|--------------|----------------|--------|--------|---------------|
| **Custom AI Personality** | ✅ Full control | ❌ Fixed | ❌ Fixed | ❌ N/A | ⚠️ IT only |
| **Custom Agents** | ✅ Define in markdown | ❌ N/A | ❌ N/A | ⚠️ Rigid | ⚠️ IT only |
| **Version Controlled** | ✅ Git-based | ❌ N/A | ❌ N/A | ❌ N/A | ❌ N/A |
| **Transparent Config** | ✅ Plain text | ❌ Black box | ❌ Black box | ⚠️ UI only | ❌ Black box |
| **Customer Can Edit** | ✅ Markdown files | ❌ N/A | ❌ N/A | ⚠️ UI only | ❌ IT only |
| **White-Glove Service** | ✅ Design partners | ❌ Self-serve | ❌ Self-serve | ❌ Self-serve | ⚠️ Enterprise only |

---

## Design Partner Program

**Status:** Recruiting for Phase 1 (Target: 3-5 companies)

### What Design Partners Get
- Free pilot for 8 weeks (worth $4,000+)
- Custom cloud VM deployment
- Customized workspace for your use cases
- Weekly 1:1 support calls
- Direct influence on product roadmap
- Early adopter pricing: $500/month (50% off)

### What We Need
- 30-min weekly feedback calls
- Honest critique of what works and doesn't
- Access to integrate with your tools (email, Slack, etc.)
- Patience with bugs and rough edges

### Ideal Design Partner Profile
- **Company size:** 20-100 employees
- **Clear pain point:** Spends 10+ hours/week on manual tasks
- **Use cases:** Email triage, lead research, report generation
- **Budget:** Can pay $500-1000/month after successful pilot
- **Decision maker engaged:** Can say yes without layers of approval

**Interested?** See [DESIGN_PARTNER_PROGRAM.md](DESIGN_PARTNER_PROGRAM.md) or email gary@[domain].com

---

## Repository Structure

```
openclaw-enterprise/
├── README.md                          # This file
├── Business_Plan.md                   # Business strategy ($7.8B TAM, Series A goals)
├── WORKSPACE_FRAMEWORK.md             # Explains workspace differentiator
├── DESIGN_PARTNER_PROGRAM.md          # Design partner recruitment
│
├── docs/                              # Documentation
│   ├── ARCHITECTURE.md                # Three-phase architecture evolution
│   ├── ROADMAP.md                     # Realistic phase-by-phase roadmap
│   ├── WORKFLOW.md                    # Development workflow
│   ├── SETUP.md                       # VM rebuild instructions
│   └── integrations/                  # Integration guides
│       ├── SLACK.md
│       ├── TEAMS.md
│       ├── EMAIL.md
│       └── GOOGLE_SHEETS.md
│
├── workspace-template/                # Template workspace for customers
│   ├── AGENTS.md
│   ├── SOUL.md
│   ├── IDENTITY.md
│   ├── TOOLS.md
│   ├── USER.md
│   └── README.md
│
├── design-partners/                   # Design partner management
│   ├── prospects.md                   # Outreach tracking
│   └── outreach-templates.md          # Email/LinkedIn templates
│
├── deploy-design-partner.sh           # Automated customer deployment
├── customize-workspace.sh             # Workspace customization script
│
└── [Personal workspace files]         # Gary's personal assistant config
    ├── AGENTS.md
    ├── SOUL.md
    ├── IDENTITY.md
    ├── TOOLS.md
    ├── USER.md
    └── [Other personal config files]
```

---

## Quick Start

### For Gary (Personal Assistant - Phase 0)

**Current status:** VM operational, OpenClaw setup in progress

**Setup completed:**
1. ✅ Created KVM VM on debian host (<TAILSCALE-IP-DEBIAN>)
2. ✅ Installed Tailscale on VM (IP: <TAILSCALE-IP-VM>)
3. ✅ Installed Node.js 22+ and OpenClaw (npm)
4. ✅ Cloned workspace repo to VM
5. ✅ Configured credentials (.env with API keys)
6. ⏳ Onboarding OpenClaw and starting gateway

See [docs/SETUP.md](docs/SETUP.md) for detailed rebuild instructions.

### For Design Partners (Phase 1)

**Deployment process:**
```bash
# 1. Customize workspace for customer
./customize-workspace.sh acmecorp

# 2. Deploy cloud VM
./deploy-design-partner.sh acmecorp john@acme.com

# 3. Onboarding call to configure credentials

# 4. Weekly check-ins and iteration
```

See [DESIGN_PARTNER_PROGRAM.md](DESIGN_PARTNER_PROGRAM.md) for full process.

---

## Roadmap Overview

| Phase | Timeline | Goal | Customers | Revenue |
|-------|----------|------|-----------|---------|
| **Phase 0** | Week 1 | Personal assistant working | 1 (Gary) | $0 |
| **Phase 1a** | Weeks 2-4 | Recruit design partners | 3-5 | $0 (free) |
| **Phase 1b** | Weeks 5-8 | Manual deployments | 3-5 | $1.5-5K/mo |
| **Phase 1c** | Weeks 9-12 | Learn & iterate | 5-10 | $5-10K/mo |
| **Phase 2a** | Weeks 13-18 | Build platform | 10 | $10K/mo |
| **Phase 2b** | Weeks 19-20 | Migrate customers | 10 | $10K/mo |
| **Phase 3** | Weeks 21-24 | Self-serve launch | 20-50 | $20-50K/mo |

See [docs/ROADMAP.md](docs/ROADMAP.md) for detailed phase breakdown.

---

## Technology Stack

### Phase 0 (Personal Assistant)
- **Infrastructure:** Local KVM VM + Tailscale VPN
- **Runtime:** Node.js 22+ with OpenClaw (npm package)
- **AI:** Claude API (Anthropic)
- **Storage:** Local workspace + git sync
- **Access:** Web-based Control UI on port 18789

### Phase 1 (Design Partners)
- **Infrastructure:** Digital Ocean droplets (1 per customer)
- **Runtime:** Node.js 22+ with OpenClaw (npm package)
- **AI:** Claude API (Anthropic)
- **Deployment:** Bash automation scripts
- **Monitoring:** Basic uptime checks
- **Access:** Web UI via Tailscale

### Phase 2 (Multi-Tenant Platform)
- **Infrastructure:** Kubernetes (GKE/EKS)
- **Database:** PostgreSQL (multi-tenant)
- **AI:** Claude API (Anthropic)
- **Frontend:** Next.js web UI
- **Auth:** Auth0 or custom OAuth
- **Billing:** Stripe
- **Monitoring:** DataDog or similar

---

## Business Model

### Phase 1: Design Partners
- **Free:** Weeks 1-8 (beta testing)
- **Paid:** $500/month (weeks 9-12, early adopter rate)
- **Value prop:** White-glove service, custom configuration, direct support

### Phase 2: Platform Pricing
- **Starter:** $299/month (1 user, basic integrations)
- **Professional:** $499/month (5 users, all integrations)
- **Business:** $799/month (unlimited users, custom agents)
- **Enterprise:** Custom pricing (SOC 2, SSO, SLA)

### Phase 3: Additional Revenue
- **Professional services:** Workspace design consulting ($5K-20K)
- **Marketplace:** Sell pre-built agent templates (20% commission)
- **API access:** For developers building on platform ($0.01/request)

---

## Market Opportunity

- **TAM:** $7.8B (AI automation for knowledge workers)
- **SAM:** $890M (SMB productivity automation, 20-500 employees)
- **SOM:** $89M (year 5 target, 10% of SAM)

**Target customers:**
1. Professional services (consulting, law, accounting)
2. Real estate agencies
3. Recruiting firms
4. Sales teams (20-100 reps)
5. Customer success teams

See [Business_Plan.md](Business_Plan.md) for full market analysis.

---

## Key Metrics (Current)

### Phase 0 Status
- **Infrastructure:** Not operational (VM destroyed, rebuilding)
- **Workspace framework:** ✅ Complete
- **Deployment automation:** ✅ Built
- **Design partner program:** ✅ Documented
- **Ready for Phase 1:** ✅ Yes (after VM rebuild)

### Phase 1 Targets (Next 12 Weeks)
- [ ] Rebuild personal VM (Week 1)
- [ ] Recruit 3-5 design partners (Weeks 2-4)
- [ ] Deploy first customer (Week 5)
- [ ] 3+ customers active (Week 8)
- [ ] 5+ customers, 3 willing to pay (Week 12)
- [ ] Clear product direction from feedback (Week 12)

---

## Success Metrics by Phase

### Phase 0 Success
- ✅ Personal assistant operational
- ✅ Workspace framework validated
- ✅ Can demonstrate to prospects
- ✅ Documentation complete

### Phase 1 Success
- [ ] 5+ active design partners
- [ ] 3+ willing to pay $500+/month
- [ ] Each using 3+ times per week
- [ ] Clear consensus on most valuable features
- [ ] At least 1 customer reference/testimonial

### Phase 2 Success
- [ ] Multi-tenant platform operational
- [ ] 20+ paying customers
- [ ] $20K+ MRR
- [ ] <5% churn rate
- [ ] NPS >50

### Phase 3 Success (Long-term)
- [ ] 100+ paying customers
- [ ] $100K+ MRR
- [ ] Clear path to Series A metrics ($1M ARR, 3x YoY growth)

---

## Contributing

**Currently:** Private development (Gary only)

**Phase 1:** Design partners provide feedback but don't commit code

**Phase 2+:** May open-source additional components beyond core OpenClaw

---

## Security & Privacy

- **Never commit secrets:** API keys, tokens, credentials stay in .env (gitignored)
- **Customer data isolation:** Each design partner gets dedicated VM
- **Encryption:** Credentials encrypted at rest, HTTPS in transit
- **Compliance:** SOC 2 Type II in progress (target: Phase 2)
- **Data retention:** Customer data deleted within 30 days of churn
- **Open source:** OpenClaw core is open source, workspace framework is proprietary

---

## Support

### For Gary (Phase 0)
- Documentation in docs/SETUP.md
- Infrastructure info in docs/ARCHITECTURE.md

### For Design Partners (Phase 1)
- **Email:** gary@[domain].com
- **Response time:** <24 hours
- **Weekly calls:** 30 minutes, scheduled
- **Emergency:** Slack/phone (provided during onboarding)

### For Platform Customers (Phase 2+)
- **Help Center:** (to be built)
- **Email support:** support@[domain].com
- **Chat support:** In-app (business tier+)
- **Phone support:** Enterprise tier only

---

## License

**Proprietary Software** - All rights reserved.

- **OpenClaw core:** Apache 2.0 (open source)
- **[BRAND_NAME] wrapper:** Proprietary (this repository)
- **Workspace framework:** Proprietary
- **Customer workspaces:** Customer owns their config files

---

## Contact

**Founder:** Gary
**Email:** gary@[domain].com
**GitHub:** gary-online/openclaw-enterprise (private)

---

## Next Immediate Actions

**This week (Phase 0):**
- [x] Document strategic pivot (this README)
- [x] Create workspace framework (WORKSPACE_FRAMEWORK.md)
- [x] Build design partner program (DESIGN_PARTNER_PROGRAM.md)
- [x] Create deployment automation (deploy-design-partner.sh)
- [ ] Rebuild personal VM
- [ ] Deploy and test personal assistant
- [ ] Update remaining docs (ROADMAP, ARCHITECTURE, SETUP)

**Next week (Phase 1 prep):**
- [ ] Identify 20+ design partner prospects
- [ ] Draft personalized outreach messages
- [ ] Send first 5 outreach emails
- [ ] Schedule intro calls
- [ ] Test deployment script with dummy customer

**Weeks 3-4 (Phase 1 launch):**
- [ ] Deploy first design partner
- [ ] Onboarding call and configuration
- [ ] First weekly check-in
- [ ] Iterate based on feedback
- [ ] Deploy design partners 2-3

---

**Status:** Phase 0 in progress | Last updated: 2026-02-07
