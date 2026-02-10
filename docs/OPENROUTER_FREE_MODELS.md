# OpenRouter Free Models for Testing

> Last updated: 2026-02-09

## Best Free Models for Atomik Bot Testing

### Top Picks

| Model | Provider | Context | Best For | OpenRouter ID |
|-------|----------|---------|----------|---------------|
| **Llama 3.3 70B** | Meta | 131K | General/best overall | `meta-llama/llama-3.3-70b-instruct:free` |
| **Gemini 2.0 Flash Exp** | Google | 1M | Long docs, multimodal | `google/gemini-2.0-flash-exp:free` |
| **DeepSeek R1 0528** | DeepSeek | 164K | Reasoning | `deepseek/deepseek-r1-0528:free` |
| **Llama 3.1 405B** | Meta | 131K | Complex tasks | `meta-llama/llama-3.1-405b-instruct:free` |
| **Mistral Small 3.1** | Mistral | 128K | General | `mistralai/mistral-small-3.1-24b-instruct:free` |
| **Devstral 2** | Mistral | 262K | Coding | `mistralai/devstral-2512:free` |
| **GPT-OSS 120B** | OpenAI | 131K | General | `openai/gpt-oss-120b:free` |
| **Nemotron 3 Nano** | NVIDIA | 256K | AI Agents | `nvidia/nemotron-3-nano:free` |
| **Gemma 3 27B** | Google | 131K | Multimodal | `google/gemma-3-27b-it:free` |
| **MiMo-V2-Flash** | Xiaomi | 262K | Coding (#1 SWE-bench) | `xiaomi/mimo-v2-flash:free` |

### Recommended for Atomik Bot

**Primary (sub-agents/background tasks):** `meta-llama/llama-3.3-70b-instruct:free`
- GPT-4 level performance, great for research agents, email drafting, general tasks

**Coding tasks:** `mistralai/devstral-2512:free`
- MIT license, agentic features, 262K context

**Long document processing:** `google/gemini-2.0-flash-exp:free`
- 1M token context for massive documents

**Reasoning/analysis:** `deepseek/deepseek-r1-0528:free`
- ⚠️ Privacy concern: servers in China, prompts may be used for training
- Use only for non-sensitive tasks

### Free Tier Limitations
- Lower rate limits than paid
- Queue priority behind paid users during peak
- Some models log prompts for training
- Availability can change without notice

### How to Use
1. Get OpenRouter API key at openrouter.ai (no credit card needed)
2. Add to OpenClaw config as auth profile
3. Reference models with `openrouter/` prefix, e.g.: `openrouter/meta-llama/llama-3.3-70b-instruct:free`
