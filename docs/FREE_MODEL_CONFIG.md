# Free OpenRouter Models — Configured for Atomik Bot

## Model Assignments

| Role | Model | Why |
|------|-------|-----|
| **Primary Brain** | `anthropic/claude-opus-4-6` | Main session, complex reasoning (paid) |
| **Sub-Agent General** | `meta-llama/llama-3.3-70b-instruct:free` | Best free all-rounder, 128K context |
| **Deep Research** | `qwen/qwen3-coder:free` | 262K context, great reasoning |
| **Coding Tasks** | `qwen/qwen3-coder:free` | Top free coding model |
| **Reasoning/Math** | `deepseek/deepseek-r1-0528:free` | Strong reasoning (China servers — non-sensitive only) |
| **Long Documents** | `stepfun/step-3.5-flash:free` | 256K context, fast |
| **Quick Tasks** | `mistralai/mistral-small-3.1-24b-instruct:free` | Fast, 128K context |
| **Fallback Router** | `openrouter/free` | Auto-routes to best available free model |
| **Vision** | `nvidia/nemotron-nano-12b-v2-vl:free` | Free vision model, 128K context |
| **Large Reasoning** | `nousresearch/hermes-3-llama-3.1-405b:free` | 405B params, massive reasoning |
| **OpenAI OSS** | `openai/gpt-oss-120b:free` | OpenAI's first open model, 131K context |
| **Agent Tasks** | `nvidia/nemotron-3-nano-30b-a3b:free` | Built specifically for AI agents, 256K context |

## Notes
- All models above are **100% free** — no credit card, no usage limits beyond rate limiting
- DeepSeek models: servers in China, prompts may be logged. Use for non-sensitive tasks only
- `openrouter/free` auto-routes to the best available free model — good fallback
- Updated: 2026-02-10
