# HEARTBEAT.md

## Email Check
- Check Gmail (atomik.botfather@gmail.com) for new unread emails
- Command: `GOG_KEYRING_PASSWORD=atomik-keyring gog gmail messages search "is:unread -in:spam" --account atomik.botfather@gmail.com --json --include-body --max 5`
- If new unread emails found, notify Gary with sender, subject, and a brief summary
- If nothing new, skip silently

## Quiet Hours
- Don't check between 23:00-08:00 ET (04:00-13:00 UTC) unless something looks urgent
