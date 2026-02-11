# Agent Personas — Atomik Bot Build Team

This document describes the specialized Claude Code agent personas for building Atomik Bot — a mobile-first AI operations layer for field medical device sales reps.

## Overview

5 agents, each with a clear role in the product build. No generic marketing or business consultants — every agent exists to ship the product.

| Agent | Role | Model | When to Use |
|-------|------|-------|-------------|
| **product-architect** | System design, interfaces, data models | opus | Architecture decisions, adapter interface design, data flow planning |
| **integration-engineer** | API adapter code, auth, error handling | opus | Writing Freshdesk/Epicor/FedEx/Twilio adapter code |
| **sales-ops-expert** | Field sales domain expertise | sonnet | Validating workflows match what reps actually do |
| **qa-tester** | Testing, edge cases, reliability | sonnet | Testing order flows, finding failure modes |
| **technical-writer** | Docs, guides, READMEs | sonnet | Rep quick-start guides, API docs, onboarding flows |

## Agent Details

### 1. Product Architect 🏗️ (`product-architect`)
- **File:** `.claude/agents/product-architect.md`
- **Owns:** Architecture decisions, adapter interfaces (TypeScript), data models, MCP tool schemas, integration sequence diagrams
- **Principles:** Adapter pattern everywhere, MCP-first, stateless where possible, fail loudly, type everything
- **Consults:** integration-engineer (feasibility), sales-ops-expert (workflow accuracy)

### 2. Integration Engineer ⚙️ (`integration-engineer`)
- **File:** `.claude/agents/integration-engineer.md`
- **Owns:** Adapter implementations, API clients, auth/retry/rate-limiting, webhook handlers, MCP tool registration
- **APIs:** Freshdesk REST v2, Epicor Kinetic REST, FedEx Ship API, Twilio WhatsApp/SMS
- **Standards:** Every API call has timeout + error classification + retry. No silent failures. TypeScript throughout.
- **Consults:** product-architect (interface questions), qa-tester (test coverage)

### 3. Sales Ops Expert 🏥 (`sales-ops-expert`)
- **File:** `.claude/agents/sales-ops-expert.md`
- **Owns:** Workflow validation, requirements from the field, template reviews, domain terminology
- **Knows:** Pay-per-surgery model, rep communication patterns, hospital logistics, instrument tracking, Shukla Medical specifics
- **Key insight:** Reps text from hospital parking lots. If it takes more than 60 seconds, they won't use it.
- **Consults:** product-architect (design feedback), technical-writer (doc review)

### 4. QA Tester 🧪 (`qa-tester`)
- **File:** `.claude/agents/qa-tester.md`
- **Owns:** Test plans, bug reports, edge case analysis, integration reliability testing
- **Focus:** 20% happy path, 80% unhappy paths — incomplete orders, API failures, duplicate detection, after-hours submissions
- **Severity guide:** Critical = order lost/surgery impacted. High = order delayed. Medium = UX issue. Low = cosmetic.
- **Consults:** integration-engineer (fix verification), sales-ops-expert (workflow accuracy)

### 5. Technical Writer 📝 (`technical-writer`)
- **File:** `.claude/agents/technical-writer.md`
- **Owns:** Rep quick-start guides, API adapter docs, integration guides, READMEs, onboarding flows
- **Rule:** Every doc passes the "parking lot test" — readable on a phone in 60 seconds
- **Style:** Bullets > paragraphs. Examples > rules. Tables > prose. No fluff.
- **Consults:** sales-ops-expert (rep-facing accuracy), integration-engineer (technical accuracy)

## Archived Agents

Previous generic agents (advertising-consultant, chief-of-staff, marketing-consultant, saas-business-consultant, etc.) have been moved to `.claude/agents/archive/`. They can be restored if needed but aren't relevant to the current product build phase.

## How They Work Together

```
Product Architect  ──designs──▶  Integration Engineer  ──builds──▶  QA Tester
       ▲                                                                │
       │                                                                │
  Sales Ops Expert ◄──validates workflows──────────────────────────────┘
       │
       ▼
  Technical Writer ──documents──▶ Rep-facing guides + Developer docs
```

---

*Updated: 2026-02-11*
*Agents: 5 product-build specialists*
*Archived: 16 generic agents*
