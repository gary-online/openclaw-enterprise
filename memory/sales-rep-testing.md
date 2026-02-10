# Sales-Rep Template Testing Log

## 2026-02-10: Initial Testing

### Mode 1: Inbox Triage
**Status:** Template validated, cannot live-test with bot email
**Issue:** `atomik.botfather@gmail.com` has 1 email total (Gary's test, in spam). Triage mode needs a real sales rep's inbox to demonstrate value.
**For demo:** Either:
1. Gary forwards some emails to the bot account to simulate
2. We test against a design partner's inbox during onboarding
3. We create synthetic test emails for the demo video
**Template quality:** AGENTS.md triage spec is solid — HOT/WARM/BATCH/ARCHIVE categories are well-defined, output format is clear, learning rules make sense.

### Mode 2: Meeting Prep
**Status:** Can test web research component, cannot test calendar (not configured)
**Blocked by:** Google Calendar not yet set up via gog CLI
**What works now:** Brave Search for company intel, LinkedIn summaries, recent news

### Mode 3: Follow-Up Drafter
**Status:** Template ready, needs email context to test meaningfully
**Can test:** Draft generation given manual input

### Mode 4: Pipeline Assistant
**Status:** Email-based tracking only (no CRM). Needs email history to analyze.
**Blocked by:** Empty inbox

### Mode 5: Prospect Research
**Status:** CAN TEST NOW — only needs web search (Brave API)
**Testing below.**

### Key Finding
The sales-rep template is designed for a customer's real workflow. Testing it on a bare bot account proves the template structure but not the product experience. For the May demo, we need either:
- Real emails flowing through the bot account
- A design partner's actual inbox connected
- A convincing synthetic dataset
