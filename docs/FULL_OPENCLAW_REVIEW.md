# The Ultimate OpenClaw Configuration Blueprint

**Date:** February 10, 2026  
**Task:** Complete review of docs.openclaw.ai for comprehensive bot configuration  
**Current State:** Discord, Slack, WebChat running. Gmail hooks. Anthropic + Google + OpenRouter auth. Ubuntu VM on Tailscale. No Mac server. No WhatsApp/Telegram/Signal yet.

---

## P0: Easy Wins (Just Config Changes)

### 🔧 Tools & Features Already Available

#### **Browser Automation** 
- **What it does:** Control a dedicated Chrome instance for web automation, screenshots, form filling
- **Setup:** Already enabled by default (`browser.enabled=true`)
- **Gary has:** ✅ Ubuntu VM with Chrome available
- **Actions:**
  - [ ] Test browser automation: `browser → start → snapshot → screenshot`
  - [ ] Configure profiles for different use cases (shopping, research, etc.)

#### **Web Tools Enhancement**
- **What it does:** Search web (Brave API) + fetch readable content from URLs
- **Gary has:** ✅ Brave API key already configured
- **Actions:**
  - [ ] Test current web search: use `web_search` tool with various queries
  - [ ] Test content extraction: use `web_fetch` on news articles, docs

#### **Sub-Agents for Background Tasks**
- **What it does:** Spawn isolated agents for research, analysis while main chat continues
- **Setup:** Works out of the box, just needs config tweaks for cost optimization
- **Actions:**
  - [ ] Configure cheaper model for sub-agents:
    ```json
    {
      "agents": {
        "defaults": {
          "subagents": {
            "model": "minimax/MiniMax-M2.1",
            "thinking": "low",
            "maxConcurrent": 4
          }
        }
      }
    }
    ```
  - [ ] Test: "Spawn a sub-agent to research the latest Node.js updates"

#### **Advanced Memory Management**
- **What it does:** Structured daily notes + long-term curated memory
- **Gary has:** ✅ Basic MEMORY.md setup
- **Actions:**
  - [ ] Enable heartbeat memory maintenance
  - [ ] Set up daily memory review schedule
  - [ ] Organize memory into categories (projects, contacts, preferences)

#### **Enhanced Model Configuration**
- **What it does:** Model fallbacks, cost optimization, per-agent model selection
- **Gary has:** ✅ Anthropic + OpenRouter configured
- **Actions:**
  - [ ] Set up model fallbacks:
    ```json
    {
      "agents": {
        "defaults": {
          "model": {
            "primary": "anthropic/claude-sonnet-4-20250514",
            "fallbacks": ["openrouter/meta-llama/llama-3.1-405b-instruct", "minimax/MiniMax-M2.1"]
          }
        }
      }
    }
    ```
  - [ ] Configure image model fallbacks
  - [ ] Test model switching with `/model` commands

---

## P1: Needs API Key or Account Signup

### 📱 Major Chat Platforms

#### **Telegram Bot** (⭐ HIGHEST PRIORITY)
- **What it does:** Most reliable channel, supports groups, inline buttons, stickers, polls
- **Setup needed:**
  - [ ] Create bot with @BotFather → get token
  - [ ] Configure: `channels.telegram.botToken: "123:abc"`
  - [ ] Set DM policy: `dmPolicy: "pairing"` (default, secure)
  - [ ] Enable group support with mention gating
- **Config:**
  ```json
  {
    "channels": {
      "telegram": {
        "enabled": true,
        "botToken": "BOT_TOKEN_FROM_BOTFATHER",
        "dmPolicy": "pairing",
        "groups": { "*": { "requireMention": true } }
      }
    }
  }
  ```
- **Features:** Draft streaming, inline buttons, stickers, polls, threading, reactions

#### **WhatsApp Integration** (⭐ HIGH PRIORITY)
- **What it does:** Most popular messaging platform globally, QR pairing, voice notes
- **Setup needed:**
  - [ ] Get a dedicated phone number (eSIM recommended: giffgaff UK, hot.at Austria)
  - [ ] QR pair with `openclaw channels login`
  - [ ] Configure allowlist
- **Hardware needed:** Spare Android phone OR eSIM + current phone for verification
- **Config:**
  ```json
  {
    "channels": {
      "whatsapp": {
        "dmPolicy": "allowlist",
        "allowFrom": ["+YOUR_NUMBER"],
        "ackReaction": {
          "emoji": "👀",
          "direct": true,
          "group": "mentions"
        }
      }
    }
  }
  ```
- **Features:** Voice notes, reactions, group management, media handling, read receipts

#### **Signal Privacy Messenger**
- **What it does:** Privacy-focused messaging, E2E encryption
- **Setup needed:**
  - [ ] Install signal-cli on Ubuntu VM
  - [ ] Register with phone number
  - [ ] Configure OpenClaw channel
- **Config:** Basic channel setup with phone number verification

### 🤖 Advanced AI Features

#### **Voice/TTS Integration (ElevenLabs)**
- **What it does:** Convert text to natural speech, voice storytelling
- **Setup needed:**
  - [ ] ElevenLabs API key
  - [ ] Configure `sag` skill for voice generation
- **Use cases:** Story narration, movie summaries, voice responses

#### **Image Analysis Enhancement**
- **What it does:** Better image understanding with dedicated vision models
- **Setup needed:**
  - [ ] Configure dedicated image model (separate from main chat model)
  - [ ] Test with Google Vision API or GPT-4 Vision

### 📧 Communication Integrations

#### **Email IMAP/SMTP Integration**
- **What it does:** Read/send emails, automated responses, email parsing
- **Setup needed:**
  - [ ] Gmail App Password OR OAuth setup
  - [ ] IMAP/SMTP configuration
  - [ ] Email filtering rules

### 📅 Calendar Integration
- **What it does:** Schedule management, meeting reminders, availability checking
- **Setup needed:**
  - [ ] Google Calendar API setup
  - [ ] CalDAV configuration for other providers
  - [ ] Timezone configuration

---

## P2: Needs Hardware/Infrastructure

### 🖥️ Mac Server for iMessage/BlueBubbles
- **What it does:** Full iMessage integration with reactions, effects, group management
- **Hardware needed:** Mac Mini/MacBook always on + macOS app
- **Setup:**
  - [ ] BlueBubbles macOS server setup
  - [ ] OpenClaw macOS node pairing
  - [ ] Configure BlueBubbles channel in OpenClaw
- **Alternative:** iMessage legacy via imsg CLI (deprecated, use BlueBubbles)

### 📱 iOS/Android Node Capabilities
- **What it does:** Camera capture, location services, notifications, screen recording
- **Gary has:** ✅ Tailscale for secure connections
- **Setup needed:**
  - [ ] Install OpenClaw iOS/Android app
  - [ ] Pair with gateway via Tailscale
  - [ ] Configure camera/location permissions
- **Features:** Remote camera, GPS location, push notifications, Canvas rendering

### 🏠 Home Automation Integration
- **What it does:** Control smart home devices, environmental monitoring
- **Hardware needed:** Home Assistant server OR HomeKit hub
- **Setup:**
  - [ ] Home Assistant installation
  - [ ] Device discovery and configuration
  - [ ] OpenClaw skills for device control

---

## P3: Nice-to-Have / Niche Platforms

### 💼 Enterprise Chat Platforms

#### **Microsoft Teams**
- **Plugin required:** teams-plugin
- **Use case:** Enterprise environments
- **Features:** Adaptive cards, enterprise SSO

#### **Mattermost**
- **Plugin required:** mattermost-plugin  
- **Use case:** Self-hosted Slack alternative
- **Features:** WebSocket API, full Slack-like functionality

#### **Matrix Protocol**
- **Plugin required:** matrix-plugin
- **Use case:** Decentralized messaging
- **Features:** Federation, E2E encryption

### 🌏 Regional/Specialized Platforms

#### **LINE (Japan/Asia)**
- **Plugin required:** line-plugin
- **API needed:** LINE Bot API
- **Use case:** Asian market communication

#### **Zalo (Vietnam)**
- **Plugin required:** zalo-plugin
- **Options:** Bot API OR personal account via QR login
- **Use case:** Vietnamese market

#### **Feishu/Lark (China)**
- **Plugin required:** feishu-plugin
- **API needed:** Feishu WebSocket API
- **Use case:** Chinese enterprise market

### 🎮 Gaming/Community Platforms

#### **Twitch Chat Integration**
- **Plugin required:** twitch-plugin
- **API needed:** Twitch IRC
- **Use case:** Streaming chat moderation/interaction

#### **Nostr Decentralized Protocol**
- **Plugin required:** nostr-plugin
- **Use case:** Decentralized social networking
- **Features:** NIP-04 encrypted DMs

---

## 🚀 Implementation Roadmap

### Phase 1: Core Expansion (This Week)
1. **Telegram Bot Setup** - Immediate high-impact addition
2. **Sub-agent Configuration** - Cost optimization and productivity boost
3. **Browser Automation Testing** - Leverage existing capabilities
4. **Model Fallback Configuration** - Reliability and cost management

### Phase 2: Mobile Integration (Next 2 Weeks)
1. **WhatsApp Setup** - Get dedicated number and configure
2. **iOS Node Pairing** - Camera and location capabilities
3. **Voice/TTS Integration** - ElevenLabs for better UX

### Phase 3: Advanced Features (Month 2)
1. **Email Integration** - Full email automation
2. **Calendar Management** - Schedule coordination
3. **Signal Setup** - Privacy-focused messaging

### Phase 4: Infrastructure (Long-term)
1. **Mac Server** - For iMessage integration
2. **Home Automation** - Smart home control
3. **Enterprise Platforms** - As needed for specific use cases

---

## 🔧 Current Infrastructure Strengths

✅ **Solid Foundation:**
- Ubuntu VM with OpenClaw gateway running
- Tailscale VPN for secure remote access
- Discord, Slack, WebChat operational
- Anthropic, Google, OpenRouter auth configured
- Gmail webhook integration working
- Browser capabilities available
- Web search (Brave API) functional

✅ **Security Setup:**
- UFW firewall configured
- fail2ban for SSH protection
- auditd for monitoring
- Automatic security updates

---

## 💡 Configuration Best Practices

### Security
- Use pairing mode for DM access (`dmPolicy: "pairing"`)
- Allowlist trusted senders in group chats
- Enable read receipts selectively
- Use acknowledgment reactions for feedback

### Performance  
- Configure model fallbacks for reliability
- Use cheaper models for sub-agents
- Enable chunking for long responses
- Set appropriate timeouts and limits

### User Experience
- Enable draft streaming where supported (Telegram)
- Configure mention patterns for group chats
- Use reaction notifications appropriately
- Set up proper message formatting per platform

---

## 📊 Next Actions Summary

**Immediate (Today/Tomorrow):**
- [ ] Create Telegram bot and configure
- [ ] Set up sub-agent model optimization
- [ ] Test browser automation capabilities
- [ ] Configure model fallbacks

**This Week:**
- [ ] Research WhatsApp number options (eSIM providers)
- [ ] Set up voice/TTS integration planning
- [ ] Test iOS node pairing

**This Month:**
- [ ] Complete WhatsApp integration
- [ ] Email/calendar integration planning
- [ ] Evaluate Mac Mini purchase for iMessage

---

*This document serves as the complete blueprint for evolving Atomik into the ultimate multi-platform AI assistant. Each priority level represents increasing complexity and infrastructure requirements, allowing for systematic implementation based on immediate needs and available resources.*