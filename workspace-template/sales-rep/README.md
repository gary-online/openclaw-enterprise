# Your AI Sales Assistant is Ready

Welcome to Atomik Bot, [USER_NAME]. This is [AI_NAME] -- your AI-powered sales operations assistant. Built to handle the admin work so you can focus on selling.

## What [AI_NAME] Does

| Mode | What It Handles | How to Use | Status |
|------|----------------|------------|--------|
| **Inbox Triage** | Categorizes email: HOT / WARM / BATCH / ARCHIVE | Automatic + `/triage` | Ready now |
| **Meeting Prep** | Company research, deal context, talking points, objection prep | Automatic (30 min before meetings) + `/prep [company]` | Ready now |
| **Follow-Up Drafter** | Drafts post-meeting follow-up emails for your review | `/followup [notes]` | Ready now |
| **Pipeline Assistant** | Stale deal alerts, weekly pipeline summary, CRM update suggestions | `/pipeline` + automatic weekly | Partial (full with CRM) |
| **Prospect Research** | Company profile, key contacts, tech stack, news, competitive intel | `/research [company]` | Ready now |

---

## 5-Minute Setup Checklist

Get the most out of your assistant by completing these during onboarding:

### 1. Fill in your profile (USER.md) -- 2 minutes
Open `USER.md` and fill in the basics:
- [ ] Your name, email, timezone, working hours
- [ ] Your quota and territory
- [ ] Your weekly schedule (which days are meeting-heavy, which are for prospecting)
- [ ] Your manager, SDR, and SE names

### 2. Set your triage rules (USER.md) -- 1 minute
In the "Email Triage Rules" section of `USER.md`:
- [ ] Add your active prospect domains to the High Priority list
- [ ] Add your VIP senders (champion at biggest deal, manager, etc.)
- [ ] Add domains to auto-archive (newsletters, vendor spam)

### 3. Set your preferences (SOUL.md) -- 1 minute
Open `SOUL.md` and confirm:
- [ ] Communication tone (default: Direct)
- [ ] Verbosity (default: Concise)
- [ ] Proactivity (default: Proactive)

### 4. Review your tools (TOOLS.md) -- 1 minute
Verify these are connected (your admin configured these during deployment):
- [ ] Gmail -- receiving emails and calendar events
- [ ] Slack -- commands and notifications
- [ ] Web search -- prospect research
- [ ] Memory -- learning your preferences

### Done. Start using it.

---

## Quick Reference: Slack Commands

Use these in your Slack DM with [AI_NAME]:

| Command | What It Does | Example |
|---------|-------------|---------|
| `/triage` | Scan inbox now, categorize everything | `/triage` |
| `/prep [company]` | Generate meeting prep brief | `/prep Acme Corp` |
| `/followup [notes]` | Draft follow-up email | `/followup Great call, they want a proposal by Friday` |
| `/followup` | Draft follow-up from last meeting context | `/followup` |
| `/pipeline` | Full pipeline summary | `/pipeline` |
| `/pipeline [company]` | Single deal deep dive | `/pipeline Acme Corp` |
| `/research [company]` | Full company research profile | `/research Acme Corp` |
| `/research [person] at [company]` | Contact research | `/research Sarah Chen at Acme Corp` |

You can also just message [AI_NAME] in plain language:
- "What's going on with the Acme deal?"
- "Prep me for my 2 PM call"
- "Draft a check-in email for GlobalTech"
- "Research TechFlow before my meeting tomorrow"

---

## What Works Now vs. Coming Soon

### Ready at Launch
These modes are fully functional today:

- **Inbox Triage** -- Email categorization, HOT alerts, daily summaries, auto-archiving. Works with Gmail webhook, no CRM needed.
- **Meeting Prep** -- Company research, attendee profiles, talking points, objection prep. Uses web search + your email history. Works without CRM (adds deal data when CRM is connected).
- **Follow-Up Drafter** -- Post-meeting email drafts, multi-stakeholder support, learns your writing style over time. Works with Gmail, no CRM needed.
- **Prospect Research** -- Full company profiles, contact research, tech stack, news, competitive intel. Powered by web search, no CRM needed.
- **Pipeline Assistant (partial)** -- Tracks deals from email activity, detects stale conversations, generates email-based pipeline summaries. Less comprehensive without CRM but still catches the important stuff.

### Enhanced with CRM (coming soon)
When the CRM adapter ships, these modes get better:

- **Meeting Prep** -- Adds deal stage, amount, logged activities, full contact history from CRM
- **Pipeline Assistant** -- Full CRM pipeline view, stage-based analysis, CRM update suggestions, forecast-ready summaries
- **Inbox Triage** -- Cross-references emails against CRM contacts for smarter categorization

### Enhanced with Accounting (coming soon)
When the accounting adapter ships:

- **Pipeline Assistant** -- Surfaces invoice status alongside deal data ("Acme has a $5K invoice 45 days overdue -- address before expansion conversation")

---

## Common Customizations

### Add a new prospect domain to HOT list
Edit `USER.md`, find "High Priority Domains," and add the domain. Takes effect within 5 minutes.

### Change notification timing
Edit `USER.md`, update `[TRIAGE_SUMMARY_TIME]` and `[PIPELINE_SUMMARY_TIME]`. Default is 8:00 AM for both.

### Adjust how much the assistant explains
Edit `SOUL.md`, change the Verbosity setting:
- **Headlines Only** -- one-line summaries
- **Concise** -- bullet points with key data (default)
- **Balanced** -- short paragraphs with context
- **Detailed** -- full explanations with reasoning

### Make the assistant more (or less) autonomous
Edit `SOUL.md`, change the Proactivity setting:
- **Reactive** -- only acts when asked
- **Moderate** -- flags things, waits for your call
- **Proactive** -- takes routine actions automatically (default)
- **Autonomous** -- handles as much as possible without asking

### Change follow-up email style
Edit `USER.md`, find "Follow-Up Preferences" and set your:
- Tone (professional-warm, direct-brief, consultative, casual)
- Length (short, medium, detailed)
- Structure (bullets, paragraphs, hybrid)
- Sign-off ("Best," / "Thanks," / "Cheers,")

The assistant also learns from your edits -- every time you modify a draft before approving, it adjusts.

---

## What to Expect

### Week 1
- Inbox triage starts working immediately -- you'll see HOT/WARM/BATCH categories
- The assistant asks more questions than usual to learn your preferences
- Follow-up drafts are decent but generic -- they improve with your edits
- Meeting prep briefs are based on web research (solid company intel, no CRM data yet)
- You might need to correct a few triage categorizations ("That should have been HOT")

### Week 2-3
- Triage accuracy improves as it learns your rules
- Follow-up drafts start sounding more like you
- Pipeline tracking picks up deals from email patterns
- You spend less time explaining preferences and more time just approving

### Month 1
- Triage runs smoothly with rare miscategorizations
- Follow-ups need minimal editing
- You have a reliable morning briefing habit
- Meeting prep is something you rely on, not just review
- Pipeline summaries help you prepare for forecast calls

### Month 2+
- The assistant feels like a team member who knows your deals
- New prospects get auto-researched without being asked
- Stale deals get caught before they go fully cold
- Your manager notices your CRM is more up to date
- You're spending 10-15 hours less per week on admin

---

## Workspace Files Reference

Your workspace is configured through 6 markdown files. Edit any of them to customize behavior.

```
~/.openclaw/workspace/
├── README.md        # This file (onboarding guide)
├── AGENTS.md        # 5 sales behavioral modes (triage, prep, followup, pipeline, research)
├── SOUL.md          # Personality: tone, verbosity, proactivity, values
├── IDENTITY.md      # Role, authority levels, boundaries, trust model
├── TOOLS.md         # Integrations: Gmail, Slack, Brave, CRM, accounting
└── USER.md          # Your profile: quota, territory, schedule, preferences
```

Changes take effect within 5 minutes. No restart needed for most edits.

---

## Getting Help

### Self-Service
- Edit workspace files to adjust behavior
- Ask [AI_NAME] directly: "Why did you categorize that email as BATCH?"
- Check logs: `journalctl --user -u openclaw-gateway -f`
- Health check: `openclaw doctor`

### Support
- **Email:** gary@atomikbot.io
- **Slack:** Your design partner channel
- **Weekly check-in:** Review what's working, what needs tuning

### Feedback That Helps Most
- "This email should have been HOT, not WARM" (with the sender/subject)
- "This follow-up draft was too formal -- here's how I'd write it" (with your edit)
- "I don't need tech stack info in my meeting prep" (specific preference)
- "Can we add [tool/feature]?" (feature request)

---

**Deployed:** [DEPLOYMENT_DATE]
**Customer:** [CUSTOMER_NAME]
**User:** [USER_NAME]
**Template:** sales-rep
**Status:** Active pilot
