# TOOLS.md - [CUSTOMER_NAME] Available Integrations

> **Note:** This file defines what external systems and tools your OpenClaw instance can access. Adding a tool here doesn't automatically enable it - you'll also need to provide credentials.

## Configuration Status

**Deployment date:** [DEPLOYMENT_DATE]
**Last updated:** [LAST_UPDATED]
**Status:** Initial configuration

### Setup Checklist
- [ ] LLM API configured (OpenRouter or Anthropic — required)
- [ ] Email integration configured
- [ ] Chat integration (Slack/Teams) configured
- [ ] Additional tools configured as needed

---

## Required Tools

### LLM API (OpenRouter or Anthropic)
**Status:** [STATUS]
**Purpose:** Core AI language model for all intelligent operations

**Option A — OpenRouter (recommended):**
```
Location: /credentials/.env
Variable: OPENROUTER_API_KEY
```

How to get API key:
1. Sign up at https://openrouter.ai
2. Go to Keys section
3. Generate new key
4. Add to .env file

Setup via CLI:
```bash
openclaw onboard --auth-choice apiKey --token-provider openrouter --token "$YOUR_OPENROUTER_KEY"
```

**Option B — Anthropic (direct):**
```
Location: /credentials/.env
Variable: ANTHROPIC_API_KEY
Format: sk-ant-xxxxx
```

How to get API key:
1. Sign up at https://console.anthropic.com
2. Navigate to API Keys section
3. Generate new key
4. Add to .env file

**Usage limits:**
- Tier 1: 50K tokens/min (recommended minimum)
- Tier 2: 100K tokens/min (for heavy usage)
- Tier 3+: Higher limits available

**Cost estimate:**
- Light usage (few queries/day): $10-50/month
- Medium usage (regular automation): $100-300/month
- Heavy usage (high-volume workflows): $500+/month

**Monitoring:**
- Track usage in Anthropic console
- OpenClaw logs token usage per interaction
- Set budget alerts in Anthropic dashboard

---

## Communication Tools

### Email (IMAP/SMTP)
**Status:** [STATUS]
**Purpose:** Read inbox, send emails, triage messages

**Configuration:**
```
Location: /credentials/.env

# For Gmail:
EMAIL_IMAP_SERVER=imap.gmail.com
EMAIL_IMAP_PORT=993
EMAIL_SMTP_SERVER=smtp.gmail.com
EMAIL_SMTP_PORT=587
EMAIL_ADDRESS=your-email@company.com
EMAIL_PASSWORD=your-app-password

# For Outlook/Office 365:
EMAIL_IMAP_SERVER=outlook.office365.com
EMAIL_IMAP_PORT=993
EMAIL_SMTP_SERVER=smtp.office365.com
EMAIL_SMTP_PORT=587
EMAIL_ADDRESS=your-email@company.com
EMAIL_PASSWORD=your-app-password

# For custom domains:
EMAIL_IMAP_SERVER=[your-mail-server]
EMAIL_IMAP_PORT=993
EMAIL_SMTP_SERVER=[your-mail-server]
EMAIL_SMTP_PORT=587
EMAIL_ADDRESS=[your-email]
EMAIL_PASSWORD=[your-password]
```

**Setup instructions:**

**Gmail:**
1. Enable 2-factor authentication
2. Generate app-specific password: https://myaccount.google.com/apppasswords
3. Use app password (not your regular password)
4. Enable IMAP in Gmail settings

**Outlook:**
1. Use your regular password OR
2. Generate app password in account settings
3. Enable IMAP in Outlook settings

**Security notes:**
- Never commit credentials to git
- Rotate passwords every 90 days
- Use app-specific passwords, not main account password
- Consider using a dedicated email account for automation

**Capabilities:**
- ✅ Read emails from inbox
- ✅ Send emails
- ✅ Search emails
- ✅ Move to folders
- ✅ Archive/delete
- ✅ Mark as read/unread
- ✅ Add labels (Gmail)
- ❌ Access calendar (use separate integration)

---

### Slack
**Status:** [STATUS]
**Purpose:** Send messages, read channels, respond to mentions

**Configuration:**
```
Location: /credentials/.env
SLACK_BOT_TOKEN=xoxb-xxxxx
SLACK_SIGNING_SECRET=xxxxx
```

**Setup instructions:**
1. Go to https://api.slack.com/apps
2. Create new app for your workspace
3. Enable Bot Token Scopes:
   - `channels:read` - Read public channels
   - `channels:history` - Read channel messages
   - `chat:write` - Send messages
   - `users:read` - Look up users
   - `im:write` - Send DMs
4. Install app to workspace
5. Copy Bot User OAuth Token (starts with xoxb-)
6. Copy Signing Secret from Basic Information

**Capabilities:**
- ✅ Send messages to channels
- ✅ Send direct messages
- ✅ Read channel messages
- ✅ Respond to mentions
- ✅ Upload files
- ⚠️ React to messages (optional scope)
- ❌ Call APIs (would need additional setup)

**Example uses:**
- Daily summary sent to #automation channel
- Alert on urgent emails
- Team notifications for completed reports
- Interactive commands (/triage, /research, etc.)

---

### Microsoft Teams
**Status:** [STATUS]
**Purpose:** Send messages, read channels, respond to mentions

**Configuration:**
```
Location: /credentials/.env
TEAMS_APP_ID=xxxxx
TEAMS_APP_PASSWORD=xxxxx
TEAMS_TENANT_ID=xxxxx
```

**Setup instructions:**
1. Go to Azure Portal > App Registrations
2. Create new registration
3. Configure API permissions:
   - `ChannelMessage.Read.All`
   - `ChannelMessage.Send`
   - `Chat.ReadWrite`
4. Generate client secret
5. Note Tenant ID, App ID, and Secret

**Capabilities:**
- ✅ Send messages to channels
- ✅ Send chat messages
- ✅ Read channel messages
- ✅ Respond to mentions
- ⚠️ More complex setup than Slack

**Note:** Teams integration is more involved. We recommend starting with email or Slack, adding Teams later if needed.

---

## Data & Productivity Tools

### Google Sheets
**Status:** [STATUS]
**Purpose:** Read/write spreadsheet data, generate reports

**Configuration:**
```
Location: /credentials/google-credentials.json
Format: Google Service Account JSON key
```

**Setup instructions:**
1. Go to Google Cloud Console
2. Create new project (or use existing)
3. Enable Google Sheets API
4. Create Service Account
5. Generate JSON key
6. Share target spreadsheets with service account email
7. Save JSON file to /credentials/google-credentials.json

**Capabilities:**
- ✅ Read cell data
- ✅ Write cell data
- ✅ Create new sheets
- ✅ Format cells
- ✅ Read formulas
- ⚠️ Charts (limited)
- ❌ Complex macros

**Example uses:**
- Import CRM data for analysis
- Export research results to sheet
- Update tracking spreadsheets
- Generate weekly reports from templates

---

### Microsoft Excel (OneDrive/SharePoint)
**Status:** [STATUS]
**Purpose:** Read/write Excel files in OneDrive or SharePoint

**Configuration:**
```
Location: /credentials/.env
MICROSOFT_CLIENT_ID=xxxxx
MICROSOFT_CLIENT_SECRET=xxxxx
MICROSOFT_TENANT_ID=xxxxx
```

**Setup instructions:**
1. Azure Portal > App Registrations
2. Create app with Microsoft Graph API permissions:
   - `Files.Read.All`
   - `Files.ReadWrite.All`
3. Generate client secret
4. Configure OAuth redirect

**Capabilities:**
- ✅ Read Excel files
- ✅ Write to Excel files
- ✅ Create new files
- ⚠️ Complex formulas (may not work)
- ❌ VBA macros

---

## Research & Web Tools

### Web Search (Brave)
**Status:** [STATUS]
**Purpose:** Search the web for information

**Configuration:**
```
Location: /credentials/.env
BRAVE_API_KEY=xxxxx
```

**Setup instructions:**
1. Sign up for Brave Search API: https://brave.com/search/api/
2. Generate API key
3. Add to .env

**Pricing:**
- Free tier: 2K queries/month
- Paid: $5-15/month for more queries

**Capabilities:**
- ✅ Web search
- ✅ News search
- ✅ Image search (results only, not download)
- ✅ Video search (metadata)

**Alternative:**
- Can use Google Custom Search API instead (similar setup)

---

### Web Browser Automation
**Status:** Experimental
**Purpose:** Visit websites, fill forms, extract data

**Configuration:**
- No credentials needed (uses built-in browser)
- May require additional setup for complex sites

**Capabilities:**
- ✅ Visit URLs
- ✅ Extract text content
- ✅ Take screenshots
- ✅ Fill simple forms
- ⚠️ Login to sites (requires credentials)
- ❌ Handle complex JavaScript apps
- ❌ Bypass CAPTCHAs

**Use cases:**
- Research company websites
- Check competitor pricing
- Monitor status pages
- Extract public data

**Limitations:**
- Some sites block automation
- Rate limiting may apply
- Not suitable for large-scale scraping

---

## CRM & Sales Tools

### Salesforce
**Status:** Planned
**Purpose:** Read/write CRM data, track leads

**Note:** Not yet implemented. Can be added if needed.

---

### HubSpot
**Status:** Planned
**Purpose:** Read/write CRM data, track contacts

**Note:** Not yet implemented. Can be added if needed.

---

## Project & Task Management

### Notion
**Status:** Planned
**Purpose:** Create pages, update databases

**Note:** Not yet implemented. Can be added if needed.

---

### Jira
**Status:** Planned
**Purpose:** Track issues, update tickets

**Note:** Not yet implemented. Can be added if needed.

---

## File Storage

### Local File System
**Status:** Active
**Purpose:** Read/write files on VM

**Configuration:**
- Workspace directory: `/home/openclaw/.openclaw/workspace/`
- Data directory: `/home/openclaw/.openclaw/data/`
- Logs directory: `/home/openclaw/.openclaw/logs/`

**Capabilities:**
- ✅ Read workspace files
- ✅ Write logs and reports
- ✅ Store intermediate data
- ✅ Version control via git

---

### Cloud Storage (S3/GCS)
**Status:** Planned
**Purpose:** Store files in cloud

**Note:** Not yet implemented. Can be added for backup or large file storage.

---

## Custom Integrations

### Custom API Integration
If you have a proprietary API or tool not listed here, we can build a custom integration.

**Requirements:**
- API documentation
- Authentication method (API key, OAuth, etc.)
- Desired operations (read, write, both)
- Rate limits and constraints

**Process:**
1. Discuss your needs during weekly check-in
2. We build the integration
3. You test it
4. We deploy to production

**Example custom integrations:**
- Internal CRM system
- Custom reporting dashboard
- Proprietary data sources
- Industry-specific tools

---

## Security & Credentials Management

### Where Credentials Are Stored
```
/home/openclaw/.openclaw/credentials/
├── .env                          # API keys, passwords
├── google-credentials.json       # Google service account
├── ssh-keys/                     # SSH keys (if needed)
└── certificates/                 # SSL certs (if needed)
```

**Security measures:**
- ✅ Encrypted at rest
- ✅ Not in git (in .gitignore)
- ✅ Restricted file permissions (chmod 600)
- ✅ Backed up separately from workspace
- ✅ Rotated regularly

### Credential Rotation Schedule
- **API keys:** Every 90 days
- **Email passwords:** Every 90 days
- **OAuth tokens:** Auto-refresh where possible
- **Service accounts:** Annual review

### If Credentials Are Compromised
1. Revoke immediately in source system
2. Generate new credentials
3. Update .env file
4. Restart OpenClaw
5. Review logs for unauthorized access
6. Notify gary@openclaw.io

---

## Usage Monitoring

### Cost Tracking
Each tool has associated costs:
- LLM API: Variable (see provider dashboard — OpenRouter or Anthropic)
- Email: Free (usually included in email hosting)
- Slack: Free (bot usage doesn't count toward user limits)
- Google Sheets: Free (within quotas)
- Brave Search: $0-15/month

**Total estimated cost:** $[ESTIMATED_COST]/month

### Usage Logs
All tool usage logged to:
```
/home/openclaw/.openclaw/logs/tool-usage.log
```

Format:
```
[timestamp] [tool] [operation] [result] [tokens/cost]
2026-01-15 09:23:41 | email | send | success | 0
2026-01-15 09:24:03 | claude | query | success | 1523 tokens
2026-01-15 09:25:17 | sheets | read | success | 0
```

Review monthly to track patterns and optimize usage.

---

## Troubleshooting

### Common Issues

**Email not connecting:**
- Check IMAP/SMTP settings
- Verify password/app-password is correct
- Ensure IMAP is enabled in email provider
- Check firewall rules

**Slack messages not sending:**
- Verify bot token is correct
- Check bot has permissions in target channel
- Ensure app is installed to workspace

**Google Sheets access denied:**
- Verify service account email has been invited to sheet
- Check API is enabled in Google Cloud Console
- Confirm JSON key file is valid

**LLM API errors:**
- Check API key is valid (OpenRouter or Anthropic)
- Verify you're within rate limits
- Check account status in your provider's dashboard

### Getting Help
If you can't resolve an issue:
1. Check logs: `journalctl -u openclaw` or `openclaw gateway status`
2. Email gary@openclaw.io with error details
3. We'll troubleshoot during next check-in call

---

## Adding New Tools

To request a new integration:
1. Identify the tool and use case
2. Provide API documentation (if available)
3. Discuss during weekly check-in
4. We'll evaluate feasibility and priority
5. If approved, we'll build and deploy

**Typical timeline:** 1-2 weeks for standard integrations

---

*Last updated: [DEPLOYMENT_DATE]*
*Customized for: [CUSTOMER_NAME]*
