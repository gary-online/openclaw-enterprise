# TOOLS.md - Sales Stack Integrations

> This file defines the tools and integrations your AI sales assistant uses. Each tool includes setup instructions, capabilities, and status.

## Configuration Status

**Deployment date:** [DEPLOYMENT_DATE]
**Last updated:** [DEPLOYMENT_DATE]
**Template:** sales-rep

### Setup Checklist
- [ ] LLM API configured (OpenRouter or Anthropic -- required)
- [ ] Gmail plugin enabled and authorized
- [ ] Slack plugin enabled and connected
- [ ] Web search (Brave) API key configured
- [ ] Workflows plugin enabled (for scheduled tasks)
- [ ] Memory-core plugin active (default)
- [ ] CRM adapter connected (optional, enhances Pipeline + Meeting Prep)
- [ ] Accounting adapter connected (optional, adds invoice data)

---

## Required OpenClaw Plugins

These plugins must be enabled for the sales assistant to function. Enable via OpenClaw CLI on the VM.

### memory-core
**Status:** Active (enabled by default)
**Purpose:** Persistent memory across sessions — stores learned preferences, deal context, triage rules, research cache

**Why required:** Every mode depends on memory. Triage rules, your writing style, deal history, and prospect research are all stored here. Without it, the assistant starts from zero every conversation.

**Setup:**
```bash
# Already enabled by default — verify with:
openclaw plugins list | grep memory-core
```

### gmail
**Status:** [STATUS]
**Purpose:** Read inbox, draft emails, send with approval, calendar access

**Why required:** Powers Inbox Triage, Follow-Up Drafter, and provides email history for Meeting Prep and Pipeline Assistant.

**Setup:**
```bash
# 1. Enable the plugin
openclaw config set plugins.entries.gmail.enabled true

# 2. Install Gmail webhook handler dependencies
# See Gmail setup guide for full Pub/Sub + Tailscale Funnel setup

# 3. Authorize your Gmail account
# Requires GCP project with Gmail API + Pub/Sub API enabled
# OAuth flow via gogcli for headless VM authorization

# 4. Start the Gmail webhook handler
openclaw webhooks gmail setup --account [USER_EMAIL] --project [GCP_PROJECT_ID]
openclaw webhooks gmail run

# 5. Restart gateway
systemctl --user restart openclaw-gateway
```

**Capabilities:**
- Read incoming emails (real-time via webhook)
- Search email history (for meeting prep and deal context)
- Draft reply emails (held for user approval)
- Send emails on user approval
- Read calendar events (meeting times, attendees)

**Security:**
- OAuth 2.0 authentication (no stored password)
- Scopes: read, compose, send, calendar read-only
- All sent emails require explicit user approval
- Email content never stored outside the VM

### slack
**Status:** [STATUS]
**Purpose:** Command interface, notifications, approval workflows

**Why required:** Primary interface for all slash commands (/triage, /prep, /followup, /pipeline, /research) and for delivering notifications, prep briefs, and draft approvals.

**Setup:**
```bash
# 1. Create Slack app at https://api.slack.com/apps (From Scratch)
# 2. Enable Socket Mode, copy App-Level Token (xapp-...)
# 3. Add bot scopes: channels:read, channels:history, chat:write,
#    users:read, im:write, im:history, app_mentions:read
# 4. Install to workspace, copy Bot Token (xoxb-...)
# 5. Enable Event Subscriptions: message.im, app_mention
# 6. App Home: Enable Messages Tab + allow Slash commands

# On the VM:
openclaw config set plugins.entries.slack.enabled true
systemctl --user restart openclaw-gateway
openclaw channels add --channel slack \
  --bot-token '[SLACK_BOT_TOKEN]' \
  --app-token '[SLACK_APP_TOKEN]'

# User pairing (required for each Slack user):
# User DMs the bot -> gets pairing code
# Owner runs: openclaw pairing approve slack <code>
```

**Capabilities:**
- Receive slash commands from user
- Deliver notifications (HOT email alerts, prep briefs, draft approvals)
- Interactive approve/edit/discard for follow-up drafts
- Daily and weekly summary delivery
- DM-based communication (private to user)

### workflows
**Status:** [STATUS]
**Purpose:** Scheduled tasks — weekly pipeline summaries, daily stale deal checks, morning triage

**Why required:** Enables automated scheduling for Pipeline Assistant (weekly summary, daily stale deal scan) and Inbox Triage (morning summary delivery).

**Setup:**
```bash
openclaw config set plugins.entries.workflows.enabled true
systemctl --user restart openclaw-gateway
```

**Scheduled tasks configured by this template:**
| Task | Schedule | Mode |
|------|----------|------|
| Morning triage summary | Daily, [TRIAGE_SUMMARY_TIME] (default 8:00 AM) | Inbox Triage |
| Stale deal check | Daily, 9:00 AM | Pipeline Assistant |
| Weekly pipeline summary | Monday, [PIPELINE_SUMMARY_TIME] (default 8:00 AM) | Pipeline Assistant |
| Research cache refresh | Weekly, Sunday 2:00 AM | Prospect Research |

---

## Web Search

### Brave Search API
**Status:** [STATUS]
**Purpose:** Prospect research, company intel, competitive intelligence, news monitoring

**Configuration:**
```bash
# API key is configured in openclaw.json:
openclaw config set tools.web.search.apiKey '[BRAVE_API_KEY]'
```

**How to get API key:**
1. Sign up at https://brave.com/search/api/
2. Generate API key
3. Configure via CLI (above)

**Pricing:**
- Free tier: 2,000 queries/month (sufficient for most reps)
- Pro tier: $5/month for 5,000 queries

**Used by:**
- Prospect Research mode (company profiles, news, tech stack)
- Meeting Prep mode (pre-call company research)
- Pipeline Assistant (monitoring prospect company news)

---

## CRM Integration (Atomik CRM Adapter)

### Overview
**Status:** Coming soon (enhances Pipeline Assistant + Meeting Prep)
**Purpose:** Read deal/contact/activity data from your CRM, suggest updates

The CRM adapter is a proprietary Atomik integration that connects your CRM to the AI assistant. It uses a universal adapter pattern — the same workspace template works regardless of CRM vendor.

### Supported CRMs
| CRM | Status | Access Level |
|-----|--------|-------------|
| HubSpot | Phase 1 | Read-only (then read-write) |
| Salesforce | Phase 2 | Read-only (then read-write) |

### Configuration (when available)
```
CRM Provider: [CRM_PROVIDER]
CRM Instance: [CRM_INSTANCE_URL]
Authentication: OAuth 2.0
```

**Setup (when adapter ships):**
1. Authenticate via OAuth flow (browser-based, one-time)
2. Grant read access to: Deals, Contacts, Activities
3. Write access added after validation period (with per-action approval)

### Data Model
The adapter reads:
- **Deals:** Stage, amount, close date, owner, associated contacts
- **Contacts:** Name, email, title, company, last activity date
- **Activities:** Emails logged, calls logged, meetings logged, notes

### What Works Without CRM
At launch, before CRM is connected:
- Pipeline Assistant tracks deals from email activity (less comprehensive)
- Meeting Prep uses email history instead of logged activities
- Follow-Up Drafter works fully (email-based)
- Inbox Triage works fully (email-based)
- Prospect Research works fully (web-based)

Estimated value without CRM: ~70% of full capability. CRM adds the remaining 30%.

---

## Accounting Integration (Atomik Accounting Adapter)

### Overview
**Status:** Coming soon
**Purpose:** Surface invoice and payment data in pipeline context

### Supported Platforms
| Platform | Status | Access Level |
|----------|--------|-------------|
| QuickBooks Online | Phase 1 | Read-only |
| Xero | Phase 2 | Read-only |

### Configuration (when available)
```
Accounting Provider: [ACCOUNTING_PROVIDER]
Authentication: OAuth 2.0
```

### Capabilities (read-only)
- Invoice status: sent, viewed, paid, overdue
- Customer payment history
- Outstanding balance by account
- Overdue invoice alerts in pipeline context

**Example in pipeline context:**
```
Deal: Acme Corp ($120K expansion)
Note: Existing customer — $5K invoice 45 days overdue. Address before expansion discussion.
```

---

## Calendar (Google Calendar)

**Status:** Included with Gmail plugin
**Purpose:** Read meeting schedule for Meeting Prep triggers

**Capabilities:**
- Read upcoming meetings (attendees, time, location/link)
- Trigger Meeting Prep mode 30 min before external meetings
- Identify meeting-free blocks for prospecting

**No write access by default.** Calendar event creation (scheduling meetings) available in Draft & Confirm mode — the assistant proposes, you confirm.

---

## Local File System

**Status:** Active
**Purpose:** Workspace config, logs, cached research, deal notes

**Paths:**
```
~/.openclaw/workspace/     # This directory (workspace config files)
~/.openclaw/credentials/   # API keys and secrets (not in git)
~/.openclaw/logs/          # Activity logs and audit trail
~/.openclaw/data/          # Cached research, deal data, exports
```

**Capabilities:**
- Read/write workspace configuration files
- Store and retrieve cached prospect research
- Write activity logs and audit trail
- Export pipeline summaries and reports

---

## Optional Plugins

These are not required but can be enabled for additional functionality.

### Discord
**Status:** Disabled (enable if your team uses Discord)
```bash
openclaw config set plugins.entries.discord.enabled true
openclaw channels add --channel discord --token '[DISCORD_BOT_TOKEN]'
systemctl --user restart openclaw-gateway
```

### Voice
**Status:** Disabled (enable for voice-based interaction)
```bash
openclaw config set plugins.entries.voice.enabled true
systemctl --user restart openclaw-gateway
```

---

## Security & Credentials

### Where Credentials Live
```
~/.openclaw/credentials/
├── .env                    # API keys (LLM, Brave, etc.)
├── google-credentials.json # GCP OAuth for Gmail
└── (future) crm-oauth/    # CRM OAuth tokens
```

### Security Rules
- Credentials directory: chmod 700 (owner-only access)
- .env file: chmod 600 (owner read/write only)
- Never committed to git (.gitignore enforced)
- Never displayed in logs, Slack messages, or email
- Rotated every 90 days (manual reminder)

### Credential Rotation Schedule
| Credential | Rotation | How |
|-----------|----------|-----|
| LLM API key | 90 days | Regenerate in provider dashboard |
| Brave API key | 90 days | Regenerate at brave.com/search/api |
| Slack tokens | Annual | Regenerate in Slack app settings |
| Gmail OAuth | Auto-refresh | Handled by OAuth library |
| CRM OAuth | Auto-refresh | Handled by adapter |

### If Credentials Are Compromised
1. Revoke the token immediately in the source system
2. Generate a new credential
3. Update on the VM: edit `~/.openclaw/credentials/.env`
4. Restart: `systemctl --user restart openclaw-gateway`
5. Review logs for unauthorized access
6. Notify your Atomik Bot admin

---

## Cost Tracking

### Monthly Cost Estimate
| Tool | Cost | Notes |
|------|------|-------|
| LLM API (Anthropic/OpenRouter) | $100-300/month | Depends on usage volume |
| Brave Search | $0-5/month | Free tier usually sufficient |
| Gmail | $0 | Included with Google Workspace |
| Slack | $0 | Bot doesn't count as paid user |
| CRM adapter | Included | Part of Atomik Bot subscription |
| Accounting adapter | Included | Part of Atomik Bot subscription |
| **Total tools cost** | **$100-305/month** | Excludes Atomik Bot subscription |

### Usage Monitoring
All tool usage is logged to:
```
~/.openclaw/logs/tool-usage.log
```

Review monthly to track API costs and optimize usage patterns.

---

## Troubleshooting

### Gmail Not Receiving Emails
- Check webhook handler: `systemctl --user status openclaw-gmail`
- Verify Pub/Sub subscription: `gcloud pubsub subscriptions list`
- Check Tailscale Funnel is active: `tailscale funnel status`
- Review logs: `journalctl --user -u openclaw-gmail -f`

### Slack Commands Not Responding
- Verify bot is online: check Slack app settings
- Check gateway: `systemctl --user status openclaw-gateway`
- Verify pairing: bot won't respond to unpaired users
- Check Socket Mode is enabled in Slack app settings

### Web Search Returning Empty Results
- Verify Brave API key: `openclaw config get tools.web.search.apiKey`
- Check API quota: visit brave.com/search/api dashboard
- Try a manual search to confirm API is working

### Scheduled Tasks Not Running
- Check workflows plugin: `openclaw plugins list | grep workflows`
- Verify gateway is running: `systemctl --user status openclaw-gateway`
- Check timezone setting matches your working hours

### Getting Help
1. Check logs: `journalctl --user -u openclaw-gateway -f`
2. Run health check: `openclaw doctor`
3. Contact your Atomik Bot admin

---

*Last updated: [DEPLOYMENT_DATE]*
*Template: sales-rep*
*Customized for: [CUSTOMER_NAME]*
