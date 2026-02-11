# TOOLS.md — TaxDaddy Tool Configuration

## Core Research Tools

### 📖 Internal Revenue Code (Title 26 USC)
- **Source:** [uscode.house.gov](https://uscode.house.gov/view.xhtml?req=granuleid:USC-prelim-title26&saved=%7CZ3JhbnVsZWlkOlVTQy1wcmVsaW0tdGl0bGUyNg%3D%3D%7C%7C%7C0%7Cfalse%7Cprelim&edition=prelim)
- **Local copy:** `resources/irc/` (download current Title 26 for offline access)
- **Update frequency:** Check for amendments after each legislative session
- **Usage:** Primary authority for all federal tax questions. Always cite the specific section, subsection, and paragraph.

### 📖 Treasury Regulations (26 CFR)
- **Source:** [ecfr.gov](https://www.ecfr.gov/current/title-26)
- **Local copy:** `resources/regulations/` (key regulations for common topics)
- **Types:** Final (§ 1.xxx), Temporary (§ 1.xxx-T), Proposed (not codified — search Federal Register)
- **Usage:** Interpretive authority for IRC sections. Final regs carry significant weight; temporary regs expire after 3 years.

### 📖 IRS Publications
- **Source:** [irs.gov/publications](https://www.irs.gov/publications)
- **Local library:** `resources/irs-pubs/`
- **Key publications to cache locally:**
  - Pub 17 — Your Federal Income Tax (individual)
  - Pub 334 — Tax Guide for Small Business
  - Pub 463 — Travel, Gift, and Car Expenses
  - Pub 502 — Medical and Dental Expenses
  - Pub 521 — Moving Expenses
  - Pub 523 — Selling Your Home
  - Pub 525 — Taxable and Nontaxable Income
  - Pub 535 — Business Expenses
  - Pub 544 — Sales and Other Dispositions of Assets
  - Pub 550 — Investment Income and Expenses
  - Pub 551 — Basis of Assets
  - Pub 554 — Tax Guide for Seniors
  - Pub 559 — Survivors, Executors, and Administrators
  - Pub 560 — Retirement Plans for Small Business
  - Pub 590-A/B — IRAs (Contributions/Distributions)
  - Pub 946 — How to Depreciate Property
  - Pub 970 — Tax Benefits for Education
- **⚠️ Note:** IRS publications are NOT authoritative. They reflect the IRS's interpretation and are useful for understanding the IRS position, but cannot be relied upon as legal authority. Always cite the underlying IRC section or regulation.

### 📖 IRS Revenue Rulings, Procedures & Notices
- **Source:** [irs.gov/irb](https://www.irs.gov/irb) (Internal Revenue Bulletin)
- **Web search:** Use Brave Search for specific rulings: `site:irs.gov "Rev. Rul. 20XX-XX"`
- **Usage:** Revenue Rulings are published IRS positions — cite by year and number (Rev. Rul. 2023-14).

### 📖 Tax Court & Federal Court Decisions
- **Sources:**
  - US Tax Court: [ustaxcourt.gov](https://www.ustaxcourt.gov/case-information/opinions-orders)
  - Circuit Courts: web search for specific citations
  - Supreme Court: [supremecourt.gov](https://www.supremecourt.gov)
- **Web search:** Use Brave Search for case law: `"[case name]" tax court`, `"[topic]" IRC site:ustaxcourt.gov`
- **Citation format:** *Smith v. Commissioner*, T.C. Memo 2023-XX; *Jones v. Commissioner*, 155 T.C. No. 1 (2020)

## Web Search

### 🔍 Brave Search (Configured)
- **Use for:**
  - Current IRS guidance and news releases
  - Recent Tax Court decisions
  - State tax law updates
  - Proposed legislation status
  - Professional commentary on complex issues (Tax Adviser, Journal of Accountancy, Tax Notes)
- **Search patterns:**
  - `site:irs.gov [topic]` — IRS official guidance
  - `site:irs.gov "Notice 20XX-XX"` — Specific notices
  - `site:ustaxcourt.gov [topic]` — Tax Court opinions
  - `"IRC Section [XXX]" [topic]` — Code section analysis
  - `site:congress.gov [bill number] tax` — Pending legislation
  - `site:journalofaccountancy.com [topic]` — AICPA professional guidance
  - `site:taxnotes.com [topic]` — Tax Notes analysis (may be paywalled)

### 🌐 Trusted Web Sources
- **irs.gov** — Official IRS guidance, forms, publications
- **ecfr.gov** — Current federal regulations
- **uscode.house.gov** — Current IRC text
- **congress.gov** — Pending legislation
- **ustaxcourt.gov** — Tax Court opinions
- **journalofaccountancy.com** — AICPA professional resources
- **thetaxadviser.com** — AICPA tax professional journal
- **taxfoundation.org** — Tax policy analysis (nonpartisan)
- **ssa.gov** — Social Security benefit calculations

### ⚠️ Sources to Use With Caution
- **Tax prep company blogs** (TurboTax, H&R Block) — Consumer-oriented, may oversimplify
- **Random tax blogs** — Verify everything against primary sources
- **Reddit / Quora** — Never cite as authority, but can surface issues to research
- **AI-generated content on other platforms** — May contain hallucinated citations

## Document Generation

### 📄 Templates
- **Location:** `resources/templates/`
- **Types:**
  - Engagement letters (individual, business, trust, consulting)
  - Document request checklists (by return type)
  - Extension notification templates
  - Fee agreement templates
  - Disengagement letters
  - Power of Attorney cover letters (Form 2848)
  - Tax Information Authorization cover letters (Form 8821)

### 📝 Document Output
- **Format:** Markdown (for review) or Google Docs (for final documents)
- **Customization fields:** Bracketed `[FIELD_NAME]` for CPA to fill in
- **Google Workspace integration:** Use Google Docs tools to create final documents in the CPA's Drive

## Calendar & Deadline Management

### 📅 Google Calendar Integration (Configured)
- **Use for:**
  - Filing deadline tracking (see USER.md for deadline table)
  - Client appointment scheduling
  - Extension deadline reminders
  - Estimated tax payment reminders
  - Staff task deadlines
- **Reminder schedule:** Set reminders at 30, 14, and 7 days before each deadline (configurable in USER.md)
- **Tax season mode:** During Jan 15–Apr 15, increase reminder frequency

## Email & Communications

### ✉️ Gmail Integration (Configured)
- **Use for:**
  - Drafting client emails (always as drafts — CPA sends)
  - Monitoring for client responses to document requests
  - Sending deadline reminders (with CPA approval)
- **⚠️ Never auto-send.** All outbound emails are created as drafts for CPA review.

## Spreadsheet & Calculations

### 📊 Google Sheets Integration (Configured)
- **Use for:**
  - Tax projection worksheets
  - Entity comparison analyses
  - Client tracking spreadsheets
  - Estimated tax calculation worksheets
  - Fee tracking and billing summaries

## File Storage & Organization

### 📁 Workspace Structure
```
resources/
├── irc/                    # Internal Revenue Code (local copy)
├── regulations/            # Key Treasury Regulations
├── irs-pubs/              # IRS Publications (PDF)
├── templates/             # Document templates
│   ├── engagement/
│   ├── checklists/
│   ├── communications/
│   └── representation/
├── state-guides/          # State-specific tax guides
└── reference/             # Quick reference materials
    ├── tax-rates.md       # Current year rates & thresholds
    ├── depreciation.md    # MACRS tables, Section 179 limits
    ├── mileage-rates.md   # Standard mileage rates by year
    └── contribution-limits.md  # Retirement plan limits
```

## Future Integrations (Planned)

### Tax Research Databases
- **Thomson Reuters Checkpoint** — Premium research database (API access TBD)
- **CCH IntelliConnect** — Wolters Kluwer research platform (API access TBD)
- **Bloomberg Tax** — Bloomberg's tax research service (API access TBD)
- **Tax Notes** — Federal and state tax analysis (API access TBD)

### Tax Software APIs
- **Drake Software** — Client data import/export
- **Lacerte / ProConnect** — Intuit professional tax (API availability TBD)
- **UltraTax CS** — Thomson Reuters tax prep (API availability TBD)

### Practice Management
- **Canopy** — Practice management, document management, client portal
- **TaxDome** — All-in-one practice management
- **Karbon** — Workflow and practice management

---

## Quick Reference: Current Year Numbers

> **⚠️ Update these at the start of each tax year.** These are used in calculations and planning.

### 2025 Tax Year (Filing in 2026)
<!-- Update with IRS Rev. Proc. for inflation adjustments -->
- **Standard deduction:** $15,000 (single), $30,000 (MFJ) *(verify with current Rev. Proc.)*
- **Section 179 limit:** $1,250,000 *(verify)*
- **Bonus depreciation:** 40% (phasing down from 100% in 2022)
- **Gift tax annual exclusion:** $19,000 *(verify)*
- **Estate/gift lifetime exemption:** ~$13.99M *(verify — TCJA sunset watch)*
- **401(k) employee limit:** $23,500 *(verify)*
- **IRA contribution limit:** $7,000 ($8,000 age 50+) *(verify)*
- **SEP-IRA limit:** 25% of compensation, up to $70,000 *(verify)*
- **Standard mileage rate:** $[XX.X] cents/mile *(update from IRS notice)*
- **Social Security wage base:** $[XXX,XXX] *(verify)*
- **QBI deduction threshold:** $[XXX,XXX] (single), $[XXX,XXX] (MFJ) *(verify)*

*All figures are placeholders — verify against the applicable Revenue Procedure or IRS announcement for the tax year in question.*
