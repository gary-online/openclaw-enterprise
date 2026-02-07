# TOOLS.md - Local Notes

> **Note:** This is the workspace configuration framework for [BRAND_NAME]. In Phase 0, this is Gary's local tool configuration. In Phase 1+, each customer will have their own TOOLS.md defining their integrations (email, Slack, Google Sheets, etc.). See [WORKSPACE_FRAMEWORK.md](WORKSPACE_FRAMEWORK.md) and [workspace-template/TOOLS.md](workspace-template/TOOLS.md) for the customer-facing version.

Skills define _how_ tools work. This file is for _your_ specifics — the stuff that's unique to your setup.

## What Goes Here

Things like:

- Camera names and locations
- SSH hosts and aliases
- Preferred voices for TTS
- Speaker/room names
- Device nicknames
- Anything environment-specific

## Examples

```markdown
### Cameras

- living-room → Main area, 180° wide angle
- front-door → Entrance, motion-triggered

### SSH

- home-server → 192.168.1.100, user: admin

### TTS

- Preferred voice: "Nova" (warm, slightly British)
- Default speaker: Kitchen HomePod
```

## Why Separate?

Skills are shared. Your setup is yours. Keeping them apart means you can update skills without losing your notes, and share skills without leaking your infrastructure.

---

Add whatever helps you do your job. This is your cheat sheet.
