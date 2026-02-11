# IRS Tax Research Library — Download Plan

*Created: 2026-02-11*

## 1. IRS Website Structure & Key Resources

The IRS hosts all downloadable content under **https://www.irs.gov/downloads/** — a browsable static file directory with **60+ subdirectories**. The most important for a CPA:

| Directory | Contents |
|-----------|----------|
| `irs-pdf/` | **Current year** forms, instructions, publications (PDFs) — THE main repository |
| `irs-prior/` | **Prior year** forms/instructions (pattern: `f941--2024.pdf`, `i941--2024.pdf`) |
| `irs-drop/` | **Advance notices** — Rev. Rulings, Rev. Procedures, Notices, Announcements pre-IRB publication |
| `irs-irbs/` | **Internal Revenue Bulletins** (PDF format, post-1995) |
| `irs-regs/` | **Treasury Regulations** and proposed/temporary regs |
| `irs-wd/` | **Written determinations** — PLRs, TAMs, Chief Counsel Advice |
| `irs-aod/` | **Actions on Decisions** — IRS position on court decisions |
| `irs-lafa/` | **Legal Advice** from Chief Counsel |
| `irs-trty/` | **Tax treaties** |
| `irs-soi/` | **Statistics of Income** data |
| `irm/` | **Internal Revenue Manual** |
| `irs-news/` | News releases |

## 2. PDF URL Patterns (Critical for Scripting)

### Current Year Forms & Publications (`/pub/irs-pdf/`)
```
Forms:        https://www.irs.gov/pub/irs-pdf/f{number}.pdf
              f1040.pdf, f1120.pdf, f1065.pdf, f1120s.pdf, f941.pdf
Schedules:    f1040s1.pdf, f1040s2.pdf, f1040sc.pdf, f1040se.pdf
Instructions: i1040gi.pdf, i1120.pdf, i1065.pdf, i941.pdf
Publications: p17.pdf, p334.pdf, p463.pdf, p502.pdf, p535.pdf, p946.pdf
W-forms:      fw2.pdf, fw4.pdf, fw9.pdf
```

### Prior Year (`/pub/irs-prior/`)
```
f941--2024.pdf, i941--2024.pdf  (double-dash + year)
```

### IRB / Guidance (`/pub/irs-drop/`)
```
Revenue Rulings:     rr-{YY}-{num}.pdf    (rr-03-60.pdf)
Revenue Procedures:  rp-{YY}-{num}.pdf    (rp-03-50.pdf)
Notices:             n-{YY}-{num}.pdf     (n-03-30.pdf)
Announcements:       a-{YY}-{num}.pdf     (a-03-40.pdf)
Treasury Decisions:  td-{num}.pdf
```

## 3. Bulk Download Methods

### Method A: wget Mirror of Directory Listings (RECOMMENDED)
The `/downloads/` directory listings are browsable. Use wget to recursively mirror:

```bash
# Current forms & publications (~3,000+ files)
wget -r -np -nd -A "*.pdf" -P ./irs-pdf/ \
  https://www.irs.gov/pub/irs-pdf/

# Prior year forms
wget -r -np -nd -A "*.pdf" -P ./irs-prior/ \
  https://www.irs.gov/pub/irs-prior/

# IRB drop items (Rev Rul, Rev Proc, Notices)
wget -r -np -nd -A "*.pdf" -P ./irs-drop/ \
  https://www.irs.gov/pub/irs-drop/

# Internal Revenue Bulletins
wget -r -np -nd -A "*.pdf" -P ./irs-irbs/ \
  https://www.irs.gov/pub/irs-irbs/

# Treasury Regulations
wget -r -np -nd -A "*.pdf" -P ./irs-regs/ \
  https://www.irs.gov/pub/irs-regs/
```

**Important flags:**
- `--wait=1 --random-wait` — Be polite, don't hammer IRS servers
- `-N` — Timestamping, only download newer files (for updates)
- `--limit-rate=500k` — Rate limit

### Method B: Targeted Download List (Curated)
Create a text file of specific high-value forms and wget with `-i`:

```bash
wget -i cpa_essentials.txt -P ./essentials/ --wait=1
```

### Method C: IRS API
**No public bulk-download API exists.** The IRS does NOT have a developer API for forms/publications. The `/developers` page 404s. There is no REST API.

However, the **forms-instructions-and-publications** page has a searchable listing with all current products that could be scraped for a complete manifest.

### Method D: IRS eBooks
The IRS offers some publications as eBooks: https://www.irs.gov/forms-pubs/ebook
These are `.epub` format — useful for mobile reading but not as comprehensive as PDF collection.

## 4. Estimated Download Sizes

| Collection | Est. Files | Est. Size |
|-----------|-----------|-----------|
| `irs-pdf/` (current forms, instructions, pubs) | ~3,500 | **8–12 GB** |
| `irs-prior/` (prior year, all years) | ~15,000+ | **20–30 GB** |
| `irs-drop/` (guidance items) | ~5,000+ | **3–5 GB** |
| `irs-irbs/` (Internal Revenue Bulletins) | ~2,000+ | **4–6 GB** |
| `irs-regs/` (regulations) | ~500+ | **1–2 GB** |
| `irs-wd/` (written determinations) | Thousands | **10+ GB** |
| **Total (full library)** | | **~50–70 GB** |
| **CPA Essentials only** | ~500 | **2–4 GB** |

## 5. Proposed Directory Structure

```
tax-research-library/
├── forms/
│   ├── current/              # Current year forms (f*.pdf)
│   ├── prior/                # Prior years, organized by year
│   │   ├── 2024/
│   │   ├── 2023/
│   │   └── .../
│   └── schedules/            # 1040 schedules, etc.
├── instructions/
│   ├── current/              # Current year instructions (i*.pdf)
│   └── prior/
├── publications/
│   ├── current/              # Current pubs (p*.pdf)
│   └── prior/
├── guidance/
│   ├── revenue-rulings/      # rr-*.pdf
│   ├── revenue-procedures/   # rp-*.pdf
│   ├── notices/              # n-*.pdf
│   ├── announcements/        # a-*.pdf
│   └── treasury-decisions/   # td-*.pdf
├── irb/                      # Internal Revenue Bulletins by year
│   ├── 2026/
│   ├── 2025/
│   └── .../
├── regulations/              # Treasury Regulations
├── written-determinations/   # PLRs, TAMs, CCA
├── treaties/                 # Tax treaties
├── irm/                      # Internal Revenue Manual
├── state/                    # State tax resources (see §7)
│   ├── NJ/
│   ├── NY/
│   └── .../
└── _metadata/
    ├── manifest.json         # Downloaded file inventory
    ├── last-sync.txt         # Timestamp of last update
    └── download-log.txt      # wget logs
```

## 6. CPA Priority Download List

### Tier 1 — Must Have (download first)
**Individual:**
- Form 1040 + all Schedules (1, 2, 3, A, B, C, D, E, F, SE, 8812, etc.)
- Instructions for all of the above
- Pub 17 (Your Federal Income Tax — the bible)

**Business:**
- Form 1120 (C-Corp), 1120-S (S-Corp), 1065 (Partnership)
- Form 1041 (Estates & Trusts), 990 (Nonprofits)
- Form 941 (Quarterly Payroll), 940 (Annual FUTA)
- All related instructions

**Employment:**
- W-2, W-3, W-4, W-9, 1099 series (MISC, NEC, INT, DIV, R, S, B, K)
- SS-4, SS-8

**Key Publications:**
- Pub 334 (Small Business Tax Guide)
- Pub 463 (Travel & Entertainment)
- Pub 502 (Medical Expenses)
- Pub 523 (Selling Your Home)
- Pub 535 (Business Expenses)
- Pub 541 (Partnerships)
- Pub 542 (Corporations)
- Pub 544 (Sales & Dispositions of Assets)
- Pub 550 (Investment Income)
- Pub 551 (Basis of Assets)
- Pub 559 (Survivors, Executors)
- Pub 590-A/B (IRAs)
- Pub 946 (Depreciation)
- Pub 15 (Circular E — Employer's Tax Guide)
- Pub 15-A, 15-B, 15-T

### Tier 2 — Very Useful
- Current year Revenue Procedures (especially RP-2025-1 for inflation adjustments)
- Current year Revenue Rulings
- Current year Notices
- Internal Revenue Bulletins (current year)
- Circular 230 (regulations governing tax practice)

### Tier 3 — Reference Library
- Full prior-year forms (last 3-5 years)
- Full IRB archive
- Treasury Regulations
- Written Determinations
- Tax treaties
- Internal Revenue Manual (sections on exam, collection, appeals)

## 7. Update Strategy

### Weekly Sync Script
```bash
#!/bin/bash
# sync-irs-library.sh — run weekly via cron
LIBRARY="$HOME/tax-research-library"
LOG="$LIBRARY/_metadata/download-log.txt"

echo "=== IRS Sync $(date) ===" >> "$LOG"

# Only download newer files (-N = timestamping)
wget -N -r -np -nd -A "*.pdf" \
  --wait=2 --random-wait --limit-rate=500k \
  -P "$LIBRARY/forms/current/" \
  https://www.irs.gov/pub/irs-pdf/ 2>> "$LOG"

wget -N -r -np -nd -A "*.pdf" \
  --wait=2 --random-wait --limit-rate=500k \
  -P "$LIBRARY/guidance/" \
  https://www.irs.gov/pub/irs-drop/ 2>> "$LOG"

echo "=== Sync Complete ===" >> "$LOG"
```

### Key Timing
- **January–February:** New tax year forms/instructions released (heaviest update period)
- **Throughout year:** Rev. Rulings, Notices, IRBs published weekly
- **Mid-year:** Updated withholding tables, inflation adjustments
- **Run sync weekly during tax season (Jan–Apr), monthly otherwise**

## 8. State Tax Resources

State resources are fragmented — no single bulk source. Strategy:

| Approach | Source | Notes |
|----------|--------|-------|
| Federation of Tax Administrators | https://www.taxadmin.org/state-tax-agencies | Links to all 50 state tax agencies |
| State-specific downloads | Each state's dept of revenue | Most have PDF forms, some have bulk listings |
| Multi-state services | CCH, Thomson Reuters, Bloomberg Tax | Commercial — comprehensive but paid |
| Tax Foundation | https://taxfoundation.org | Free research, comparison data, rate tables |

**For Gary's NJ focus:**
- NJ Division of Taxation: https://www.nj.gov/treasury/taxation/
- Forms: https://www.nj.gov/treasury/taxation/forms-home.shtml
- Key NJ forms: NJ-1040, NJ-1065, CBT-100 (corp), NJ-W4

**Recommendation:** Start with IRS federal library. Add state resources per-state as needed. Don't try to mirror all 50 states.

## 9. Implementation Steps

1. **Create directory structure** (see §5)
2. **Download Tier 1** via curated list (~500 files, ~2-4 GB) — same day
3. **Mirror `irs-pdf/` fully** — overnight job
4. **Mirror `irs-drop/` and `irs-irbs/`** — second night
5. **Set up cron job** for weekly sync
6. **Build manifest/index** — parse filenames into searchable JSON
7. **Optional:** Build local search (grep PDFs, or extract text with `pdftotext` and index with ripgrep)

## 10. Legal Notes

- IRS materials are **public domain** (US government works)
- No copyright restrictions on downloading or redistribution
- Be respectful of server resources — use rate limiting and off-peak hours
- The IRS does not require registration or API keys for PDF access
