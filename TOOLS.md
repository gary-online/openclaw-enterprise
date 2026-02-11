# TOOLS.md - Local Notes

This is Atomik's cheat sheet for Gary's infrastructure and tool configuration.

## SSH Hosts

- **openclaw-vm** — Ubuntu VM running OpenClaw gateway
  - User: gary
  - Access via Tailscale (use `tailscale status` for current IP)
  - Bash alias on debian host: `ssh gary@<TAILSCALE-IP>`

- **debian** — Main development host, KVM hypervisor
  - Tailscale connected

## Bash Aliases (on debian host)

- `openclaw-tunnel` — Opens SSH tunnel to VM port 18789 for web UI access
- `run-openclaw-vm` — Starts the KVM VM via virsh

## Services

- **openclaw-gateway** — systemd user service on openclaw-vm
  - Port: 18789
  - Restart: `systemctl --user restart openclaw-gateway`
  - Status: `systemctl --user status openclaw-gateway`
  - Logs: `journalctl --user -u openclaw-gateway`

## APIs Configured

- **LLM API (OpenRouter or Anthropic)** — AI model API, key in `~/.openclaw/credentials/.env`
- **Brave Search** — Web search API, key in `~/.openclaw/credentials/.env`

## Web UI

- Access via SSH tunnel: `http://localhost:18789`
- Chat session: `http://localhost:18789/chat?session=main`

## Security Tools (on openclaw-vm)

- **UFW** — Firewall, SSH from Tailscale subnet only
- **fail2ban** — SSH brute-force protection
- **auditd** — File access monitoring
- **unattended-upgrades** — Automatic security patches

## Git

- Repo: `gary-online/openclaw-enterprise` (private, GitHub)
- On VM: `~/.openclaw/workspace`
- On debian host: `~/Projects/openclaw-enterprise`

## Integrations (Configured)

- **Google Workspace** — OAuth via MCP, account: `atomik.botfather@gmail.com`
  - Gmail, Docs, Sheets, Calendar, Drive all accessible
- **HubSpot** — MCP integration active (may not be primary CRM long-term; evaluating whether Freshdesk replaces this for order tracking)

## Integrations (Not Yet Configured — Atomik Bot Stack)

### Freshdesk (Ticketing / Order Lifecycle)
- **What:** REST API v2 — tickets, contacts, companies, conversations
- **Base URL:** `https://{domain}.freshdesk.com/api/v2/`
- **Auth:** API key (base64 encoded as `{api_key}:X`)
- **Key endpoints:** `GET/POST /tickets`, `GET /contacts`, `PUT /tickets/{id}`
- **Needed:** Freshdesk account, API key, custom ticket fields for order data (rep, surgeon, product, ship date)
- **Status:** ⬜ Not configured

### Epicor / Kinetic (ERP — Orders, Inventory, Pricing)
- **What:** REST API v2 — sales orders, inventory, parts, pricing
- **Base URL:** `https://{server}/api/v2/odata/{company}/`
- **Auth:** Basic auth or API key + OAuth2 (depends on deployment)
- **Key endpoints:** `Erp.BO.SalesOrderSvc`, `Erp.BO.PartSvc`, `Erp.BO.InvTransferSvc`
- **Needed:** Epicor instance URL, API credentials, company ID, BAQ names for common queries
- **Note:** Shukla Medical runs Kinetic (cloud). Gary has access as a user — need admin/API creds.
- **Status:** ⬜ Not configured

### FedEx (Shipping — Labels, Tracking)
- **What:** FedEx REST API (new OAuth2-based, replaces legacy SOAP)
- **Base URL:** `https://apis.fedex.com/` (production) / `https://apis-sandbox.fedex.com/`
- **Auth:** OAuth2 client credentials flow (`client_id` + `client_secret`)
- **Key endpoints:** `POST /ship/v1/shipments` (create), `GET /track/v1/trackingnumbers` (track)
- **Needed:** FedEx developer account, API key + secret, Shukla's shipper account number
- **Status:** ⬜ Not configured

### Twilio (SMS + WhatsApp — Rep Chat Channel)
- **What:** Programmable Messaging API — SMS and WhatsApp Business
- **Base URL:** `https://api.twilio.com/2010-04-01/Accounts/{AccountSid}/`
- **Auth:** Account SID + Auth Token (basic auth)
- **Key endpoints:** `POST /Messages.json` (send), webhooks for inbound
- **WhatsApp:** Requires approved message templates + WhatsApp Business profile
- **Needed:** Twilio account, phone number, WhatsApp Business approval, webhook endpoint
- **Note:** This is the front door — reps text this number to submit orders
- **Status:** ⬜ Not configured

## 📚 Detailed Integration Guides

For in-depth API documentation, authentication walkthroughs, and implementation notes, see:

- `docs/integrations/` — Per-integration deep-dive guides
- `docs/integrations/README.md` — Index of all integration docs and their status

These guides cover field mappings, error handling, rate limits, and implementation patterns that don't belong in this cheat sheet.

---

Update this as new tools and integrations come online.
