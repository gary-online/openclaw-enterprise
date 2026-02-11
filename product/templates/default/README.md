# OpenClaw Workspace - [CUSTOMER_NAME]

> **Your customized AI automation workspace**

## Welcome!

This is your OpenClaw workspace - a set of configuration files that define how your AI assistant behaves. Think of this as the "brain" of your automation system.

## What's Here

### Core Configuration Files

- **[AGENTS.md](AGENTS.md)** - Your AI agents and what they do
  - Defines specific agents (EmailTriageAgent, ResearchAgent, etc.)
  - Sets responsibilities, tools, and activation patterns
  - Customize to add new agents or modify existing ones

- **[SOUL.md](SOUL.md)** - The personality and communication style
  - How the AI talks to you (formal, casual, brief, detailed)
  - Core values and decision-making principles
  - Error handling and adaptation behavior

- **[IDENTITY.md](IDENTITY.md)** - Who the AI is and its role
  - What role it plays in your organization
  - Access permissions and boundaries
  - Relationship to you and your team

- **[TOOLS.md](TOOLS.md)** - Available integrations
  - Email, Slack, Google Sheets, etc.
  - How to configure each tool
  - Credentials location and setup instructions

- **[USER.md](USER.md)** - Information about you and your team
  - Your working hours, preferences, priorities
  - Team structure and VIP contacts
  - Current projects and goals

## How It Works

1. **You edit these files** to customize behavior
2. **OpenClaw reads them** on startup and uses them as instructions
3. **Changes take effect** after restart (or automatically within 5 min)
4. **Version controlled** via git so you can track changes and revert if needed

## Getting Started

### First-Time Setup
1. Read through each file to understand what's configurable
2. Update placeholders (anything in [BRACKETS])
3. Configure credentials in `/credentials/.env` (see TOOLS.md)
4. Test with a simple command
5. Iterate based on results

### Daily Usage
- **Via Slack:** Message the bot with commands or requests
- **Via Email:** AI monitors inbox and acts according to rules
- **Via SSH:** Direct terminal access for advanced usage
- **Scheduled:** Agents run automatically on their schedules

### Making Changes
```bash
# SSH to your VM
ssh openclaw@[your-vm-ip]

# Navigate to workspace
cd ~/.openclaw/workspace

# Edit files
nano AGENTS.md

# Commit changes
git add .
git commit -m "Updated email triage rules"

# Restart to apply (if not auto-reloading)
cd ~/
openclaw gateway restart
```

## Common Customizations

### Add a New Agent
1. Edit `AGENTS.md`
2. Add a new section with agent definition
3. Specify tools, responsibilities, activation
4. Restart OpenClaw
5. Test the new agent

### Change Communication Style
1. Edit `SOUL.md`
2. Adjust Tone, Verbosity, or Proactivity settings
3. Changes apply immediately (no restart needed)

### Add a New Integration
1. Edit `TOOLS.md` to document the tool
2. Add credentials to `/credentials/.env`
3. Test the integration
4. Update relevant agents to use the new tool

### Update Priorities
1. Edit `USER.md` priorities section
2. AI will adjust focus based on new priorities
3. Mention in next check-in call

## Support

### Onboarding Call
Schedule your first session: gary@openclaw.io

### Weekly Check-ins
Review progress, issues, and improvements

### Documentation
- Deployment guide: `/home/gary/Projects/openclaw-enterprise/docs/SETUP.md`
- Integration guides: `/home/gary/Projects/openclaw-enterprise/docs/integrations/`
- Troubleshooting: Check `journalctl -u openclaw` or `openclaw gateway status`

### Contact
- **Email:** gary@openclaw.io
- **Slack:** [Your design partner channel]
- **Issues:** Report bugs or request features

## Directory Structure

```
~/.openclaw/
├── workspace/              # This directory (workspace config)
│   ├── AGENTS.md
│   ├── SOUL.md
│   ├── IDENTITY.md
│   ├── TOOLS.md
│   ├── USER.md
│   ├── README.md          # This file
│   └── .git/              # Version control
├── credentials/           # API keys and secrets (not in git)
│   ├── .env
│   └── google-credentials.json
├── logs/                  # Activity logs
│   ├── daily-activity.log
│   └── tool-usage.log
└── data/                  # Working data
    └── exports/           # Generated reports, exports
```

## Best Practices

### Security
- ✅ Never commit credentials to git
- ✅ Rotate API keys every 90 days
- ✅ Review access permissions regularly
- ✅ Use app-specific passwords for email

### Configuration
- ✅ Start conservative, increase autonomy over time
- ✅ Commit changes with descriptive messages
- ✅ Test changes before fully deploying
- ✅ Document custom rules and why they exist

### Iteration
- ✅ Give feedback when AI makes mistakes
- ✅ Note manual tasks that could be automated
- ✅ Suggest new agents or tools during check-ins
- ✅ Measure time saved and ROI

## Version History

### Initial Setup ([DEPLOYMENT_DATE])
- Created workspace from template
- Configured for [PRIMARY_USE_CASE]
- Initial agents: EmailTriageAgent, ResearchAgent

### Updates
*(Track major changes here)*

---

**Deployed:** [DEPLOYMENT_DATE]
**Customer:** [CUSTOMER_NAME]
**Primary User:** [USER_NAME]
**Status:** Active pilot

*For detailed documentation, see: https://github.com/openclaw/openclaw-enterprise*
