# MCP Servers for Atomik Bot — Office Worker Productivity

**Created:** 2026-02-10
**Type:** Research Document (not implementation plan)
**Related:** [ROADMAP.md](ROADMAP.md) | [WRAPPER_ARCHITECTURE_PLAN.md](WRAPPER_ARCHITECTURE_PLAN.md) | [../STRATEGY.md](../STRATEGY.md)

---

## Context

Atomik Bot targets SMB office workers (20-100 employees) drowning in admin work. MCP servers extend what the AI can directly interact with — email, calendars, documents, CRMs, spreadsheets. The right MCP integrations turn Atomik from "chat assistant" into "admin autopilot."

This is a **research document**, not a code implementation plan. It recommends which MCP servers to evaluate and in what priority order.

---

## Tier 1: Must-Have (Core Office Admin)

These cover the daily admin grind that every office worker hates.

### Google Workspace MCP Server
- **Repo:** [taylorwilsdon/google_workspace_mcp](https://github.com/taylorwilsdon/google_workspace_mcp)
- **Covers:** Gmail, Calendar, Docs, Sheets, Slides, Drive, Tasks, Forms, Chat
- **Why:** Single server, 100+ tools, covers the entire Google stack. Most SMBs run on Google Workspace. One integration replaces 5+ standalone ones.
- **Key workflows:** Triage inbox, schedule meetings, draft docs, update spreadsheets, file organization
- **Auth:** OAuth 2.0 with auto-refresh

### Microsoft 365 MCP Server
- **Repo:** [Softeria/ms-365-mcp-server](https://github.com/Softeria/ms-365-mcp-server) (community) + [Microsoft Agent 365](https://learn.microsoft.com/en-us/microsoft-agent-365/tooling-servers-overview) (official)
- **Covers:** Outlook Mail, Calendar, OneDrive, Teams, Excel, SharePoint, To Do, Planner
- **Why:** The other half of the SMB market runs on Microsoft 365. Same admin pain, different stack.
- **Key workflows:** Email management, meeting scheduling, Teams messages, Excel reports, SharePoint docs
- **Auth:** Graph API with OAuth 2.0

### HubSpot MCP Server
- **Repo:** [Official HubSpot MCP](https://developers.hubspot.com/mcp)
- **Covers:** Contacts, companies, deals, tickets, notes, tasks
- **Why:** HubSpot Free CRM is everywhere in the SMB market. Bi-directional — read AND write. Admin workers spend hours on CRM data entry.
- **Key workflows:** Log calls, update deals, create contacts from emails, generate pipeline reports

---

## Tier 2: High-Value (Amplifiers)

These multiply the impact of the Tier 1 integrations.

### Notion MCP Server
- **Why:** Many SMBs use Notion as their internal wiki/project tracker. Atomik can keep it updated automatically.
- **Workflows:** Meeting notes to Notion, project status updates, knowledge base maintenance

### Slack MCP Server
- **Note:** OpenClaw already has Slack as a channel plugin. An MCP server would give Atomik the ability to *read and search* Slack history, not just respond to messages.
- **Workflows:** "What did the team discuss about X?", summarize channels, find decisions

### Brave Search / Web Search MCP
- **Why:** Office workers constantly research — vendors, competitors, answers to questions. Gives Atomik web access for research tasks.
- **Workflows:** Vendor research, competitor analysis, "find me a template for X"

### PDF Generation MCP
- **Why:** Reports, invoices, proposals — office workers generate PDFs constantly.
- **Workflows:** Generate weekly reports from data, create proposals, format documents for sharing

---

## Tier 3: Nice-to-Have (Differentiators)

These separate Atomik from generic AI assistants.

### Accounting/Invoicing (QuickBooks, Xero)
- **Why:** Bookkeeping is the #1 admin time-sink for small businesses. If Atomik can categorize expenses, generate invoices, reconcile — that's a killer feature.
- **Status:** Community MCP servers exist but maturity varies. Worth watching.

### Project Management (Asana, Monday, Linear, Jira)
- **Why:** Task tracking across tools is painful. Atomik syncing tasks between PM tools and calendar would save hours.
- **Status:** Several community servers available

### E-signature (DocuSign, HelloSign)
- **Why:** Contract admin is tedious. Atomik preparing docs for signature saves time.

### WayStation (Universal Connector)
- **Why:** Connects to Notion, Monday, AirTable, and more through a single MCP server. Good for covering many tools without individual integrations.

---

## Recommended Evaluation Order

| Priority | Server | Reason |
|---|---|---|
| 1 | Google Workspace | Covers most SMB admin in one integration |
| 2 | HubSpot CRM | CRM data entry is universally hated admin work |
| 3 | Microsoft 365 | Covers the other half of the market |
| 4 | Notion | Common internal wiki, easy win |
| 5 | PDF Generation | Tangible output workers can use immediately |
| 6 | Brave Search | Web research for office tasks |

---

## How to Add MCP Servers to OpenClaw (Customer VMs)

OpenClaw doesn't have native MCP support, but the community `openclaw-mcp-adapter` plugin bridges the gap. MCP tools become native OpenClaw agent tools.

### Per-Customer Configuration (in openclaw.json)

```json
{
  "plugins": {
    "entries": {
      "mcp-adapter": {
        "enabled": true,
        "config": {
          "servers": {
            "google-workspace": {
              "transport": "stdio",
              "command": "npx",
              "args": ["google-workspace-mcp"],
              "env": {
                "GOOGLE_CLIENT_ID": "${GOOGLE_CLIENT_ID}",
                "GOOGLE_CLIENT_SECRET": "${GOOGLE_CLIENT_SECRET}"
              }
            },
            "hubspot": {
              "transport": "stdio",
              "command": "npx",
              "args": ["@hubspot/mcp-server"],
              "env": {
                "HUBSPOT_ACCESS_TOKEN": "${HUBSPOT_ACCESS_TOKEN}"
              }
            }
          }
        }
      }
    }
  }
}
```

Credentials go in `~/.openclaw/.env` (never in openclaw.json). Each customer gets only the servers they need.

---

## Implementation Plan — Phase 0 First

**Goal:** Install the MCP adapter + Google Workspace MCP server on the Phase 0 VM, verify Atomik can use Google tools (Calendar, Docs, Sheets, etc.), then build CLI tooling.

### Step 1: Install MCP adapter plugin on Phase 0 VM
```bash
ssh gary@100.73.250.103 "openclaw plugins install mcp-adapter"
```
If `openclaw plugins install` doesn't exist, fall back to npm install in the extensions directory.

### Step 2: Install Google Workspace MCP server
```bash
ssh gary@100.73.250.103 "npm install -g google-workspace-mcp"
```
Or use npx in the config (no global install needed).

### Step 3: Configure in openclaw.json
Add the mcp-adapter plugin entry with the Google Workspace server. Set up OAuth credentials in `~/.openclaw/.env`.

### Step 4: Restart gateway and test
- Restart: `systemctl --user restart openclaw-gateway`
- Verify plugin loaded: `openclaw plugins list`
- Test via Slack/Discord: ask Atomik to check calendar, list recent docs, etc.

### Step 5: If Google Workspace works, add HubSpot
Same pattern — install npm package, add to config, provide API token.

### Step 6: Document what worked, then build CLI tooling
Once validated, build:
- `atomik integrations list/enable/disable/status` CLI commands
- Integration registry (available servers, required credentials)
- Deploy script integration selection

---

## Files to Create/Modify (future, after Phase 0 validation)

| File | Action |
|---|---|
| `atomik-cli/src/commands/integrations.js` | **New** — CLI command group |
| `atomik-cli/src/lib/integrations/registry.js` | **New** — MCP server catalog |
| `atomik-cli/src/lib/integrations/configure.js` | **New** — inject config into remote openclaw.json |
| `deploy-design-partner.sh` | Add MCP adapter install + integration selection |

---

## Strategic Considerations

- **OpenClaw already has channel plugins** (Slack, Discord, Gmail) — MCP servers add *tool access* (read/search/write) on top of the channel *communication* that already works.
- **Each MCP server = a selling point** on the website. "Works with Gmail, Calendar, HubSpot, Sheets..." is how SMBs evaluate tools.
- **Phase 1 design partners** should drive which integrations come first — ask them what tools they use daily.
- **Security:** Every MCP server means another OAuth token to manage per customer. Credentials stored in `~/.openclaw/.env`, never in config files or git.
- **Licensing:** Verify each MCP server's license before bundling with the commercial product.
- **"Install all, configure per-customer"** — the MCP adapter plugin + server npm packages get installed on every VM. Servers are only *enabled* in openclaw.json when the customer has credentials.

---

## Sources

- [Official MCP Servers](https://github.com/modelcontextprotocol/servers)
- [Awesome MCP Servers](https://mcpservers.org/)
- [Google Workspace MCP](https://github.com/taylorwilsdon/google_workspace_mcp)
- [Microsoft 365 MCP](https://github.com/Softeria/ms-365-mcp-server)
- [Microsoft Agent 365 Tooling](https://learn.microsoft.com/en-us/microsoft-agent-365/tooling-servers-overview)
- [HubSpot MCP](https://developers.hubspot.com/mcp)
- [MCP Servers Directory](https://mcp.so/)
- [Awesome MCP Servers (curated)](https://github.com/wong2/awesome-mcp-servers)
- [openclaw-mcp-adapter](https://www.npmjs.com/package/openclaw-mcp-adapter)
