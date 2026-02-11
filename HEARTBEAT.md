# HEARTBEAT.md

## Proton Email Check (Primary)
- Sync first: `mbsync -a 2>/dev/null && notmuch new 2>/dev/null`
- Check for new/unread: `notmuch search --format=json tag:new OR tag:unread 2>/dev/null`
- If new emails found, triage them using the HOT/WARM/BATCH/ARCHIVE categories:
  - **HOT:** Replies from active contacts, deal-related, urgent requests → notify Gary on Slack immediately
  - **WARM:** Internal updates, follow-ups needed → flag for next check-in
  - **BATCH:** Newsletters, notifications, FYI → include in daily summary only
  - **ARCHIVE:** Expired links, automated alerts → skip silently
- If nothing new, skip silently

## Gmail Check (Bot Account — Placeholder)
- Check Gmail (atomik.botfather@gmail.com) for new unread emails
- Command: `GOG_KEYRING_PASSWORD=atomik-keyring gog gmail messages search "is:unread -in:spam" --account atomik.botfather@gmail.com --json --include-body --max 5`
- If new unread emails found, notify Gary with sender, subject, and a brief summary
- If nothing new, skip silently

## Product Build Check
- Run `cd /home/gary/.openclaw/workspace && git log --oneline -5 2>/dev/null` to see recent commits
- Check for uncommitted work: `git status --short 2>/dev/null`
- If there are failing tests or stale branches, mention it to Gary
- Only check 1-2x per day — don't nag

## Freshdesk Ticket Queue (When Integrated)
- Once Freshdesk API is configured, check for stuck/overdue tickets
- Flag any ticket open >24h with no update
- Flag any ticket assigned to Gary with a pending rep reply
- **Status:** ⬜ Not yet active — skip until Freshdesk API is in TOOLS.md as configured

## Quiet Hours
- Don't check between 23:00-08:00 ET (04:00-13:00 UTC) unless something looks urgent
