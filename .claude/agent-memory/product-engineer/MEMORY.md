# Product Engineer — Agent Memory

## Feature Backlog

### IMAP/SMTP Universal Email Channel Plugin (Priority: High)
**Status:** Not started — scoped, owner approved
**Why:** OpenClaw only has Gmail Pub/Sub for email. Building a universal IMAP/SMTP channel plugin would:
- Work with ANY email provider (Gmail, Proton Mail via Bridge, Outlook, iCloud, self-hosted)
- Be a commercial wrapper differentiator — no other OpenClaw deployment has this
- Remove the GCP dependency for email (no Pub/Sub, no gogcli, no gcloud needed)

**Technical scope:**
- OpenClaw plugin using `api.registerChannel()` from `openclaw/plugin-sdk`
- IMAP connection management (auth, reconnect, TLS, IDLE for push)
- Email parsing (MIME, attachments, HTML-to-text)
- Thread tracking (In-Reply-To, References headers)
- SMTP send with rate limiting
- Config: server, port, credentials per account
- Error handling and reconnect logic

**Reference:** Slack plugin at `/usr/lib/node_modules/openclaw/extensions/slack/index.ts` is a clean example of channel registration pattern.

**Owner decision:** Gary approved scoping this as a future build. Skip for now, use Gmail Pub/Sub in the interim.
