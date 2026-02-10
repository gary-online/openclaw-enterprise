# OpenClaw Capabilities Audit

> Generated: 2026-02-10 | Config source: `~/.openclaw/openclaw.json`
> Gateway version: 2026.2.9 | Runtime: Node v22.22.0 on Linux

---

## Current Configuration Summary

| Area | Status |
|------|--------|
| **Primary Model** | `anthropic/claude-opus-4-6` |
| **Fallbacks** | `google/gemini-2.5-pro`, `openrouter/openai/gpt-4o` |
| **Auth Profiles** | Anthropic, OpenRouter, Google (all token/api_key) |
| **Channels** | Discord ✅, Slack ✅ (socket mode) |
| **Heartbeat** | 30m, active 08:00–23:00 ET |
| **Cron** | Enabled |
| **Hooks** | Enabled (Gmail preset configured) |
| **Browser** | **Disabled** (`browser.enabled: false`) |
| **Web Search** | Brave Search ✅ |
| **Web Fetch** | Enabled ✅ |
| **Sandbox** | Not configured (off) |
| **TTS** | Not configured |
| **Memory Search** | Not configured (no explicit setting) |
| **Gateway Auth** | Token-based, loopback bind, port 18789 |
| **Agents** | 6 defined (main/Atomik, CodeCraft, Riley, Scholar, Forge, Quill) |
| **Subagents** | maxConcurrent: 8 |
| **Tailscale** | Mode: off |

---

## Section A: Already Available / Just Needs Config

These capabilities are ready to turn on with config changes only — no external accounts or new API keys needed.

### 1. Browser Automation
**What:** Agent-controlled Chromium browser for web automation, screenshots, page interaction.
**Current:** Disabled (`browser.enabled: false`)
**Config to enable:**
```json5
{
  browser: {
    enabled: true,
    defaultProfile: "openclaw",
    headless: true,    // headless for server
    noSandbox: true,   // needed in some Linux envs
  }
}
```
**Prerequisites:** Chromium/Chrome installed on the VM. May need: `apt install chromium-browser` or `google-chrome-stable`.
Check: `which chromium-browser || which google-chrome-stable`

### 2. Text-to-Speech (TTS) — Edge TTS (free, no API key)
**What:** Convert outbound replies to audio. Edge TTS uses Microsoft's neural TTS service, no API key required.
**Config to enable:**
```json5
{
  messages: {
    tts: {
      auto: "always",  // or "inbound" or "tagged"
      provider: "edge",
      edge: {
        enabled: true,
        voice: "en-US-GuyNeural",
      }
    }
  }
}
```

### 3. Memory Search (Vector)
**What:** Semantic search over `MEMORY.md` and `memory/*.md` files. Auto-selects embedding provider.
**Current:** Not explicitly configured (may auto-enable if OpenAI/Gemini/Google keys exist).
**Config to enable (using existing Google key):**
```json5
{
  agents: {
    defaults: {
      memorySearch: {
        enabled: true,
        provider: "gemini",
        // or "openai" if you add an OpenAI key
      }
    }
  }
}
```
**Note:** Will auto-select provider based on available keys. Google key already configured.

### 4. Sandboxing (Docker)
**What:** Run agent tools in Docker containers for isolation. Critical for multi-agent security.
**Config to enable:**
```json5
{
  agents: {
    defaults: {
      sandbox: {
        mode: "non-main",  // sandbox group/channel sessions; main stays on host
        scope: "session",
        workspaceAccess: "none",
      }
    }
  }
}
```
**Prerequisites:** Docker installed on VM. Check: `which docker && docker info`

### 5. Elevated Exec Mode
**What:** Allow sandboxed agents to escape to host for specific commands, with approval flow.
**Config to enable:**
```json5
{
  tools: {
    elevated: {
      enabled: true,
      allowFrom: {
        discord: ["YOUR_DISCORD_USER_ID"],
        slack: ["YOUR_SLACK_USER_ID"],
      }
    }
  }
}
```

### 6. Exec Approvals (Host Command Safety)
**What:** Require approval before running commands on the gateway host.
**Config to enable:**
```json5
// In ~/.openclaw/exec-approvals.json:
{
  "version": 1,
  "defaults": {
    "security": "allowlist",
    "ask": "on-miss",
    "askFallback": "deny"
  }
}
```

### 7. Block Streaming (Progressive Replies)
**What:** Send assistant replies in chunks as they generate, instead of waiting for full completion.
**Config to enable:**
```json5
{
  agents: {
    defaults: {
      blockStreamingDefault: "on",
      blockStreamingBreak: "text_end",
      blockStreamingCoalesce: { minChars: 500, maxChars: 1500, idleMs: 1000 },
    }
  }
}
```

### 8. Human-Like Pacing
**What:** Add randomized delays between block replies for natural feel.
**Config:**
```json5
{
  agents: {
    defaults: {
      humanDelay: "natural",  // 800-2500ms between blocks
    }
  }
}
```

### 9. Hooks (Event-Driven Automation)
**What:** Run scripts on agent events (session reset, boot, etc.).
**Current:** Hooks enabled, Gmail preset configured.
**To enable bundled hooks:**
```bash
openclaw hooks list
openclaw hooks enable session-memory
openclaw hooks enable command-logger
```

### 10. Webhook Endpoints (External Triggers)
**What:** Let external systems trigger agent runs via HTTP POST.
**Current:** Already configured (`hooks.enabled: true`, token set).
**Endpoints available:**
- `POST /hooks/wake` — wake the agent with a system event
- `POST /hooks/agent` — run an isolated agent turn with delivery

### 11. Multi-Agent Channel Routing (Bindings)
**What:** Route specific Discord/Slack channels or DMs to specific agents.
**Current:** 6 agents defined but no bindings configured.
**Config to enable:**
```json5
{
  bindings: [
    { agentId: "coding-assistant", match: { channel: "discord", peer: { kind: "channel", id: "CHANNEL_ID" } } },
    { agentId: "researcher", match: { channel: "slack", peer: { kind: "channel", id: "CHANNEL_ID" } } },
  ]
}
```

### 12. Per-Agent Sandbox & Tool Restrictions
**What:** Different security postures per agent.
**Config example:**
```json5
{
  agents: {
    list: [
      {
        id: "sales-rep",
        sandbox: { mode: "all", scope: "agent" },
        tools: {
          allow: ["read", "web_search", "web_fetch", "message"],
          deny: ["exec", "write", "edit", "browser"]
        }
      }
    ]
  }
}
```

### 13. Compaction Memory Flush
**What:** Auto-save durable memories before context compaction.
**Config:**
```json5
{
  agents: {
    defaults: {
      compaction: {
        memoryFlush: {
          enabled: true,
          softThresholdTokens: 4000,
        }
      }
    }
  }
}
```

### 14. Typing Indicators Tuning
**What:** Control when/how typing indicators appear.
**Current:** Default (instant for DMs, message-based for groups).
**Config:**
```json5
{
  agents: {
    defaults: {
      typingMode: "thinking",  // or "message", "instant", "never"
      typingIntervalSeconds: 6,
    }
  }
}
```

### 15. Anthropic Prompt Caching
**What:** Cache system prompts for faster/cheaper Anthropic API calls.
**Config:**
```json5
{
  agents: {
    defaults: {
      models: {
        "anthropic/claude-opus-4-6": {
          params: { cacheRetention: "long" }  // 1-hour cache
        }
      }
    }
  }
}
```

### 16. Heartbeat Reasoning Delivery
**What:** Send reasoning alongside heartbeat alerts for transparency.
**Config:**
```json5
{
  agents: {
    defaults: {
      heartbeat: {
        includeReasoning: true,
      }
    }
  }
}
```

### 17. Discord Guild/Channel Allowlisting
**What:** Control which Discord servers and channels the bot responds in.
**Current:** `groupPolicy: "allowlist"` but no guilds configured.
**Config:**
```json5
{
  channels: {
    discord: {
      guilds: {
        "GUILD_ID": {
          channels: {
            "general": { allow: true },
            "bot-commands": { allow: true },
          }
        }
      }
    }
  }
}
```

### 18. Slack Channel Allowlisting
**What:** Control which Slack channels the bot responds in.
**Current:** `groupPolicy: "allowlist"` but no channels configured.
**Config:**
```json5
{
  channels: {
    slack: {
      channels: {
        "#general": { allow: true },
      }
    }
  }
}
```

### 19. Subagent Model Override
**What:** Use a cheaper model for subagent tasks to save costs.
**Config:**
```json5
{
  agents: {
    defaults: {
      subagents: {
        model: "google/gemini-2.5-pro",  // cheaper than Opus for background work
        // or "openrouter/openai/gpt-4o"
      }
    }
  }
}
```

### 20. Skills System
**What:** Teach the agent new capabilities via SKILL.md files.
**Current:** Skills infrastructure is active, `nodeManager: "npm"` configured.
**To use:** Create skills in `~/.openclaw/workspace/skills/` or install from ClawHub:
```bash
# Browse: https://clawhub.com
# Install: inside workspace, run clawhub install <skill-slug>
```

### 21. Tailscale Integration
**What:** Expose gateway via Tailscale Serve (private) or Funnel (public).
**Current:** `tailscale.mode: "off"`.
**Config to enable (private tailnet access):**
```json5
{
  gateway: {
    tailscale: {
      mode: "serve",  // or "funnel" for public
    }
  }
}
```
**Prerequisite:** Tailscale already installed and connected on the VM.

### 22. Gateway Control UI
**What:** Web-based admin dashboard for chat, config editing, approvals.
**Current:** Already available at `http://127.0.0.1:18789/` via SSH tunnel.

### 23. TUI (Terminal UI)
**What:** Rich terminal chat interface.
**Usage:** `openclaw tui` (local) or `openclaw tui --url ws://host:port --token TOKEN` (remote).

---

## Section B: Needs External Setup First

These require new accounts, API keys, hardware, software installs, or external services.

### 1. Telegram Channel
**What:** Chat with the bot via Telegram DMs and groups.
**Needs:**
- Create a Telegram bot via @BotFather → get bot token
- `TELEGRAM_BOT_TOKEN=...`
**Config:**
```json5
{
  channels: {
    telegram: {
      enabled: true,
      botToken: "123:abc",
      dmPolicy: "pairing",
    }
  }
}
```

### 2. WhatsApp Channel
**What:** Chat via WhatsApp (web/Baileys).
**Needs:**
- Separate phone number (recommended) or link to existing WhatsApp
- QR code scan via `openclaw channels login`
**Config:**
```json5
{
  channels: {
    whatsapp: {
      dmPolicy: "allowlist",
      allowFrom: ["+1XXXXXXXXXX"],
    }
  }
}
```

### 3. Signal Channel
**What:** Chat via Signal.
**Needs:**
- Java runtime installed
- `signal-cli` installed and linked to a phone number
- Separate Signal number recommended
**Config:**
```json5
{
  channels: {
    signal: {
      enabled: true,
      account: "+1XXXXXXXXXX",
      cliPath: "signal-cli",
    }
  }
}
```

### 4. Matrix Channel (Plugin)
**What:** Decentralized messaging via Matrix/Element/Beeper.
**Needs:**
- `openclaw plugins install @openclaw/matrix`
- Matrix account on a homeserver + access token
**Config:**
```json5
{
  channels: {
    matrix: {
      enabled: true,
      homeserverUrl: "https://matrix.example.org",
      accessToken: "syt_...",
    }
  }
}
```

### 5. Microsoft Teams (Plugin)
**What:** Chat via MS Teams.
**Needs:**
- `openclaw plugins install @openclaw/msteams`
- Azure Bot registration (App ID + client secret + tenant ID)
- Public HTTPS endpoint for webhooks
**Config:**
```json5
{
  channels: {
    msteams: {
      enabled: true,
      appId: "<APP_ID>",
      appPassword: "<APP_PASSWORD>",
      tenantId: "<TENANT_ID>",
      webhook: { port: 3978, path: "/api/messages" },
    }
  }
}
```

### 6. Google Chat (Plugin)
**What:** Chat via Google Workspace Chat.
**Needs:**
- Google Cloud project with Chat API enabled
- Service account JSON key
- Public HTTPS endpoint for webhooks
**Config:**
```json5
{
  channels: {
    googlechat: {
      enabled: true,
      serviceAccountFile: "/path/to/service-account.json",
      webhookPath: "/googlechat",
    }
  }
}
```

### 7. iMessage via BlueBubbles
**What:** Chat via iMessage.
**Needs:**
- macOS machine with Messages app signed in
- BlueBubbles server app installed
- Public or tunnel URL for webhooks

### 8. Feishu/Lark (Plugin)
**What:** Chat via Feishu/Lark enterprise messenger.
**Needs:** `openclaw plugins install @openclaw/feishu` + Feishu app credentials.

### 9. LINE (Plugin)
**What:** Chat via LINE messenger.
**Needs:** `openclaw plugins install @openclaw/line` + LINE Messaging API credentials + public HTTPS webhook.

### 10. Mattermost (Plugin)
**What:** Chat via self-hosted Mattermost.
**Needs:** `openclaw plugins install @openclaw/mattermost` + Mattermost bot token + server URL.

### 11. Twitch (Plugin)
**What:** Chat in Twitch streams.
**Needs:** `openclaw plugins install @openclaw/twitch` + Twitch OAuth token + client ID.

### 12. Nostr (Plugin)
**What:** Decentralized messaging via Nostr protocol.
**Needs:** `openclaw plugins install @openclaw/nostr` + Nostr private key (nsec).

### 13. Tlon/Urbit (Plugin)
**What:** Decentralized messaging via Urbit.
**Needs:** `openclaw plugins install @openclaw/tlon` + Urbit ship URL + login code.

### 14. Zalo (Plugin)
**What:** Chat via Zalo (Vietnam messaging app).
**Needs:** `openclaw plugins install @openclaw/zalo` + Zalo bot token.

### 15. Nextcloud Talk (Plugin)
**What:** Chat via Nextcloud Talk.
**Needs:** `openclaw plugins install @openclaw/nextcloud-talk` + Nextcloud server + bot registration.

### 16. TTS with OpenAI or ElevenLabs
**What:** Higher-quality TTS with premium voices.
**Needs:**
- OpenAI: `OPENAI_API_KEY` → config `messages.tts.provider: "openai"`
- ElevenLabs: `ELEVENLABS_API_KEY` → config `messages.tts.provider: "elevenlabs"`

### 17. Audio Transcription (Deepgram)
**What:** Transcribe inbound voice notes to text.
**Needs:** `DEEPGRAM_API_KEY`
**Config:**
```json5
{
  tools: {
    media: {
      audio: {
        enabled: true,
        models: [{ provider: "deepgram", model: "nova-3" }],
      }
    }
  }
}
```

### 18. Firecrawl (Anti-Bot Web Extraction)
**What:** Better web_fetch for JS-heavy/bot-protected sites.
**Needs:** `FIRECRAWL_API_KEY` from firecrawl.dev
**Config:**
```json5
{
  tools: {
    web: {
      fetch: {
        firecrawl: {
          apiKey: "FIRECRAWL_API_KEY",
        }
      }
    }
  }
}
```

### 19. Perplexity Sonar (AI Web Search)
**What:** AI-synthesized web search answers with citations.
**Needs:** `PERPLEXITY_API_KEY` or use via existing OpenRouter key
**Config (via OpenRouter — already available!):**
```json5
{
  tools: {
    web: {
      search: {
        provider: "perplexity",
        perplexity: {
          model: "perplexity/sonar-pro",
          // Uses OPENROUTER_API_KEY automatically
        }
      }
    }
  }
}
```
**Note:** Since you have OpenRouter configured, this may work without a new key.

### 20. Voice Calls (Plugin)
**What:** Outbound/inbound voice calls via Twilio, Telnyx, or Plivo.
**Needs:**
- `openclaw plugins install @openclaw/voice-call`
- Twilio/Telnyx/Plivo account + credentials
- Phone number + public webhook URL

### 21. Gmail Pub/Sub (Real-Time Email)
**What:** Instant email notifications via Google Cloud Pub/Sub.
**Current:** Partially configured (topic, subscription, account set).
**Still needs:**
- `gog` (gogcli) installed and authorized
- Google Cloud Pub/Sub topic created and watch active
- Tailscale Funnel or other public endpoint for push delivery
**Status:** Config is in place; need to complete the gog/pubsub pipeline.

### 22. Amazon Bedrock Models
**What:** Use AWS-hosted Claude and other models.
**Needs:** AWS credentials (access key + secret or EC2 instance role).

### 23. Ollama (Local Models)
**What:** Run open-source LLMs locally.
**Needs:**
- Install Ollama: https://ollama.ai
- Pull a model: `ollama pull llama3.3`
- Set `OLLAMA_API_KEY=ollama-local`

### 24. Docker (for Sandboxing)
**What:** Required for sandbox mode.
**Needs:** Docker Engine installed on the VM.
```bash
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker gary
```

### 25. Chromium Browser (for Browser Tool)
**What:** Required for browser automation.
**Needs:** Chromium or Chrome installed.
```bash
sudo apt install -y chromium-browser
# or
sudo apt install -y google-chrome-stable
```

### 26. LLM Task Plugin
**What:** JSON-only LLM steps for workflow automation.
**Needs:** Enable plugin + allowlist tool.
**Config:**
```json5
{
  plugins: {
    entries: {
      "llm-task": { enabled: true }
    }
  },
  agents: {
    list: [{ id: "main", tools: { allow: ["llm-task"] } }]
  }
}
```

### 27. QMD Memory Backend (Experimental)
**What:** Advanced local-first search with BM25 + vectors + reranking.
**Needs:**
- Bun runtime installed
- QMD CLI installed (`bun install -g https://github.com/tobi/qmd`)
- SQLite with extensions support

---

## Priority Recommendations

### Quick Wins (5 minutes each)
1. **Enable browser** — install Chromium + flip config flag
2. **Enable Edge TTS** — zero-cost, just config
3. **Enable memory search** — uses existing Google key
4. **Enable prompt caching** — save money on Anthropic calls
5. **Configure subagent model** — use cheaper model for background work
6. **Enable block streaming** — better UX on Discord/Slack

### Medium Effort (30 min each)
1. **Add Telegram** — create bot via BotFather, add token
2. **Install Docker + enable sandboxing** — critical for multi-agent security
3. **Set up agent bindings** — route channels to specialized agents
4. **Complete Gmail Pub/Sub** — finish the pipeline (config already started)
5. **Install Chromium + enable browser** — web automation capability

### Bigger Projects
1. **WhatsApp integration** — needs dedicated phone number
2. **Voice calls** — needs telephony provider account
3. **Matrix/Teams/Google Chat** — each needs its own account setup
4. **Local models (Ollama)** — needs GPU or powerful CPU for useful models

---

## Config File Locations Reference

| File | Purpose |
|------|---------|
| `~/.openclaw/openclaw.json` | Main gateway config (JSON5) |
| `~/.openclaw/credentials/.env` | API keys and secrets |
| `~/.openclaw/agents/<id>/agent/auth-profiles.json` | Per-agent OAuth/API auth |
| `~/.openclaw/cron/jobs.json` | Cron job definitions |
| `~/.openclaw/exec-approvals.json` | Exec approval policy |
| `~/.openclaw/devices/paired.json` | Paired device registry |
| `~/.openclaw/workspace/` | Agent workspace (AGENTS.md, SOUL.md, skills/, memory/) |
| `~/.openclaw/skills/` | Shared managed skills |
