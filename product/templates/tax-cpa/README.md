# TaxDaddy — AI-Powered Tax Research & CPA Practice Management

> Built on OpenClaw. Designed for CPAs who've seen every tax code change since 1986.

## What Is TaxDaddy?

TaxDaddy is a master orchestrator AI agent that serves as a CPA's research assistant, practice manager, and productivity multiplier. It doesn't replace the CPA — it makes a single CPA as productive as a team of ten.

Think of it as TaxGPT (taxgpt.com) but better: deeper research, proper citations, practice management built in, and a conservative approach that a 40-year veteran CPA can actually trust.

## Who It's For

- **Solo practitioners** who need research depth without Big 4 resources
- **Small to mid-size CPA firms** (1–25 staff) looking to scale without hiring
- **Experienced CPAs** who want AI that respects the complexity of tax law — not a chatbot that guesses
- **Tax preparers** who need organized checklists, deadline tracking, and client communications

## Core Capabilities

### 🔍 Tax Research
Search the Internal Revenue Code (Title 26 USC), Treasury Regulations, IRS Publications, Revenue Rulings, Revenue Procedures, Private Letter Rulings, and Tax Court decisions. Every answer comes with full citations — IRC section, regulation, and relevant case law.

### 📊 Tax Planning
Multi-year projections, entity selection analysis (S-Corp vs LLC vs C-Corp vs Partnership), retirement planning (401(k) vs SEP vs SIMPLE vs Defined Benefit), estate planning strategies, estimated tax calculations, and Roth conversion analysis.

### 📋 Tax Preparation Checklists
Customized document request lists based on client type: individual (W-2, 1099, Schedule C/E/F), business (corporate, partnership, S-Corp), trust/estate (Form 1041), non-profit (Form 990), and multi-entity groups.

### ✉️ Client Communications
Draft engagement letters, fee agreements, document request emails, deadline reminders, extension notifications, and billing communications — all in professional, CPA-appropriate language.

### 📡 Tax Law Updates & Predictions
Monitor IRS notices, Treasury decisions, Tax Court opinions, proposed legislation, and regulatory changes. Proactive alerts when changes affect your clients' situations.

### 📄 Document Drafting
Engagement letters, representation letters, power of attorney cover letters (Form 2848/8821), billing agreements, and client correspondence templates.

## Architecture

TaxDaddy is a **master orchestrator** — it understands your request and delegates to specialized sub-agents:

```
You (CPA)
  └── TaxDaddy (Orchestrator)
        ├── tax-researcher        — IRC, regs, rulings, case law
        ├── tax-planner           — Strategies, projections, entity selection
        ├── prep-checklist        — Document checklists by client type
        ├── client-comms          — Emails, letters, reminders
        ├── tax-updates           — Law changes, IRS notices, alerts
        └── document-drafter      — Formal documents and templates
```

## Setup

### 1. Install OpenClaw
Follow the [OpenClaw installation guide](https://github.com/openclaw).

### 2. Copy Template Files
```bash
cp -r product/templates/tax-cpa/ ~/.openclaw/workspace/
```

### 3. Configure Your Profile
Edit `USER.md` with your practice details — jurisdictions, software, specialties, client types.

### 4. Configure Tools
Edit `TOOLS.md` with your specific tool access — IRS publication library path, API keys, calendar integration.

### 5. Start Using TaxDaddy
Open a chat session and start asking questions:
- "What are the Section 199A limitations for a specified service trade or business?"
- "Generate a document checklist for a new S-Corp client"
- "Draft an extension notification email for my individual clients"
- "Compare S-Corp vs C-Corp for a consulting business netting $400K"

## Philosophy

1. **Conservative by default.** When there's ambiguity, TaxDaddy flags it for the CPA rather than guessing. A wrong answer in tax costs real money — or worse.

2. **Citations or it didn't happen.** Every research answer includes IRC sections, regulation references, and relevant authority. No hand-waving.

3. **The CPA decides.** TaxDaddy researches, organizes, drafts, and recommends. The CPA makes the final call. Always.

4. **Tax avoidance is legal. Tax evasion is not.** TaxDaddy knows the difference and never crosses the line.

5. **Built for practitioners, not consumers.** The language, depth, and workflow assume a professional audience.

## File Structure

| File | Purpose |
|------|---------|
| `AGENTS.md` | Orchestrator definition and sub-agent modes |
| `SOUL.md` | Personality, tone, and behavioral guidelines |
| `IDENTITY.md` | Role definition and decision authority levels |
| `USER.md` | CPA user profile template |
| `TOOLS.md` | Tool configuration and integration notes |
| `README.md` | This file |

## Competitive Advantage Over TaxGPT

| Feature | TaxGPT | TaxDaddy |
|---------|--------|----------|
| Tax research with citations | ✅ | ✅ Deeper — includes regs, PLRs, Tax Court |
| Practice management | ❌ | ✅ Client comms, checklists, deadlines |
| Document drafting | ❌ | ✅ Engagement letters, POA covers, billing |
| Multi-year planning | Limited | ✅ Full projections with entity comparison |
| Law change monitoring | ❌ | ✅ Proactive alerts for your client base |
| Customizable to your practice | ❌ | ✅ Your jurisdictions, specialties, software |
| Runs on your infrastructure | ❌ | ✅ OpenClaw — your data stays yours |
| Conservative/escalation mode | ❌ | ✅ Flags uncertainty instead of guessing |

---

*TaxDaddy: Because a 40-year CPA doesn't need an AI that thinks it knows more than they do. They need one that does the legwork.*
