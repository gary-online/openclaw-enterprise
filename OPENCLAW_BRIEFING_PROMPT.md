# OpenClaw AI Briefing Prompt

*Use this prompt to brief another AI on our current OpenClaw setup, capabilities, and gaps.*

---

## PROMPT START

You are being briefed on an AI assistant setup called **OpenClaw** that Gary is using as a prototype/foundation for a business called "OpenClaw Enterprise Solutions."

### Current Technical Configuration

**Runtime Environment:**
- OpenClaw runs inside a Linux VM called `openclaw-vm` (Ubuntu, kernel 5.15)
- Gary starts it from his host machine using a bash alias: `openclaw`
- The OpenClaw Gateway daemon runs inside the VM on port 18789
- Current interface: webchat (local browser connection)
- Workspace directory: `/home/gary/.openclaw/workspace`

**Architecture:**
```
[Gary's Host Machine]
       │
       │ bash alias "openclaw"
       ▼
[openclaw-vm (Linux VM)]
       │
       ├── openclaw-gateway (daemon, port 18789)
       ├── openclaw-tui (terminal UI)
       └── workspace files
              │
              ▼
       [Claude API - anthropic/claude-sonnet-4-20250514]
```

**Configured Services:**
- ✅ Anthropic Claude API (claude-sonnet-4-20250514 model)
- ✅ Brave Search API (free tier, 1 req/sec rate limit)
- ❌ No messaging channels configured yet (Slack, Teams, Discord, etc.)
- ❌ No email (SMTP/IMAP) configured
- ❌ No calendar integrations

---

### What OpenClaw CAN Currently Do

| Capability | Status | Notes |
|------------|--------|-------|
| **File Operations** | ✅ Full | Read, write, edit files in workspace |
| **Shell Commands** | ✅ Full | Execute bash commands, manage processes |
| **Web Search** | ✅ Limited | Brave Search API (rate limited on free plan) |
| **Web Fetch** | ✅ Full | Scrape/extract content from URLs |
| **Browser Automation** | ✅ Available | Playwright-based browser control |
| **Memory/Context** | ✅ Full | MEMORY.md, daily notes, workspace files |
| **Cron/Scheduling** | ✅ Available | Schedule tasks and reminders |
| **Sub-Agents** | ✅ Available | Spawn isolated sessions for background work |
| **Canvas UI** | ✅ Available | Present HTML/web UIs to user |
| **Code Execution** | ✅ Via shell | Can run Python, Node, etc. if installed |

**Current Practical Use Cases:**
- Research and analysis (web search + fetch + synthesis)
- Document creation and editing (business plans, reports)
- File organization and workspace management
- Shell scripting and automation within the VM
- Strategic planning and brainstorming

---

### What OpenClaw CANNOT Currently Do (Gaps)

Based on the "OpenClaw Enterprise Solutions" business plan, here are the gaps between the **vision** and the **current prototype**:

| Planned Capability | Current Status | Gap |
|--------------------|----------------|-----|
| **Slack Integration** | ❌ Not configured | Need Slack app/bot setup |
| **Teams Integration** | ❌ Not configured | Need Teams app setup |
| **Email Agent** | ❌ Not built | No SMTP/IMAP, no email drafting/triage |
| **Excel/Spreadsheet Agent** | ❌ Not built | Can't manipulate Excel files intelligently |
| **Dedicated Browser Agent** | 🟡 Partial | Has browser tool, but no "agent" wrapper for complex workflows |
| **API Agent** | ❌ Not built | No CRM/ERP/HRIS integrations |
| **Multi-User/Multi-Tenant** | ❌ Single user | Enterprise isolation not implemented |
| **Customer-Facing Product** | ❌ Not built | This is a dev/prototype setup |
| **SSO/SAML** | ❌ Not available | No enterprise auth |
| **Usage Metering/Billing** | ❌ Not built | No task counting or billing system |

**Key Limitations:**
1. **No external messaging** — Can't send/receive Slack, Teams, or email messages
2. **No proactive outreach** — Only responds when Gary initiates via webchat
3. **Single-user only** — Not a multi-tenant SaaS product
4. **VM-bound** — Runs only inside Gary's local VM, not cloud-deployed
5. **Rate-limited search** — Brave free tier limits research speed

---

### The Business Vision vs. Current Reality

**What Gary Wants to Build (from Business Plan):**
> "OpenClaw Enterprise Solutions" — A multi-platform AI Gateway that integrates into Slack/Teams and automates office "grunt work" by giving AI access to browsers, Excel, and email.

**What Currently Exists:**
> A single-user AI assistant running in a local VM with file/shell/web capabilities, useful for research and document creation, but lacking the messaging integrations, specialized agents, and SaaS infrastructure needed for the enterprise product.

**The Gap:**
The current OpenClaw setup is a **developer tool / personal assistant**, not the **enterprise SaaS product** described in the business plan. Think of it as the "engine" that could power the product, but the product wrapper (Slack/Teams apps, specialized agents, billing, multi-tenancy) hasn't been built yet.

---

### What Gary Needs Help With

Based on the business plan, the next steps to close the gap are:

1. **Slack/Teams Integration** — Build or configure bot apps for these platforms
2. **Email Agent** — SMTP/IMAP integration + intelligent email handling
3. **Excel Agent** — Python/pandas-based spreadsheet manipulation
4. **Browser Agent Wrapper** — Higher-level automation workflows
5. **Cloud Deployment** — Move from local VM to hosted infrastructure
6. **Multi-Tenancy** — Isolate customer workspaces
7. **Billing/Metering** — Track task usage for pricing model

---

## PROMPT END

*Feel free to ask clarifying questions about this setup or help Gary plan the next development phases.*
