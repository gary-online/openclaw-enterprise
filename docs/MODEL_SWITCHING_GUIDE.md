# Intelligent Model Switching Guide

## 🎯 Current Setup

You're now using **DeepSeek models by default** to maximize your $60 OpenRouter credit (~180M tokens!).

Claude Code will **automatically suggest switching to Opus 4.6** when it detects hard/critical tasks.

---

## 📊 Quick Reference

### Current Models (DeepSeek Mode)
```bash
# Check what models you're using
claude-model-status
```

Output:
```
Current models:
  Opus:   deepseek/deepseek-r1
  Sonnet: deepseek/deepseek-v3.2
  Haiku:  deepseek/deepseek-r1-0528:free
```

---

## 🔄 Switching Models

### Available Presets

```bash
# Cost-saving mode (DEFAULT) - DeepSeek models
claude-use-deepseek

# Max quality mode - Claude Opus 4.6 for everything
claude-use-opus

# Balanced mode - Mix of Claude models
claude-use-claude

# GPT mode - OpenAI GPT-4/5 models
claude-use-gpt

# Check current configuration
claude-model-status
```

### How to Switch

1. **Run the command** in your terminal:
   ```bash
   claude-use-opus
   ```

2. **Restart Claude Code** (environment variables only load at startup)

3. **Work on your task** with the new model

4. **Switch back** when done:
   ```bash
   claude-use-deepseek
   ```

5. **Restart Claude Code again** to apply

---

## 🧠 When Claude Suggests Opus

Claude will **proactively detect** these scenarios and suggest switching:

### 1. Complex Architecture/Design
- Multi-component system design
- Architectural decisions with long-term impact
- Large codebase refactoring
- Database schema changes

### 2. Hard Coding Problems
- Obscure bugs with limited info
- Complex algorithms (graphs, optimization, parsing)
- Unfamiliar APIs/frameworks
- Security/crypto/distributed systems

### 3. Data Complexity
- Complex data migrations
- Intricate SQL with multiple joins
- Data pipelines with edge cases
- Complex file parsing

### 4. Critical Infrastructure
- Security hardening
- Production deployment
- Database migrations
- Anything risking data loss/downtime

### 5. User Signals Difficulty
- "This is tricky", "stuck on", "having trouble"
- Multiple failed attempts
- Asking for help after trying

---

## 💰 Cost Breakdown

### Your $60 Credit Gets You:

| Model | Tokens/Dollar | Total with $60 |
|-------|---------------|----------------|
| **DeepSeek v3.2** (default sonnet) | 3M | **180M tokens** |
| **DeepSeek R1 Free** (default haiku) | ∞ | **UNLIMITED** |
| **Claude Opus 4.6** | 67K | **4M tokens** |
| **Claude Sonnet 4.5** | 111K | **6.7M tokens** |

### Strategy
- ✅ Use **DeepSeek** for 95% of work (massive savings)
- ✅ Switch to **Opus 4.6** for critical 5% (max quality)
- ✅ Switch back to **DeepSeek** after hard task
- ✅ Your $60 lasts **45x longer** than pure Opus!

---

## 📝 Example Workflow

### Scenario: Building a complex integration

```bash
# 1. Start with DeepSeek (default)
claude-model-status
# Output: deepseek/deepseek-v3.2

# 2. Working on basic features... (DeepSeek handles this fine)

# 3. Claude detects hard task and suggests:
#    🧠 Opus 4.6 Recommended: This involves complex API authentication
#    with OAuth2 flows. Switch to Opus for better accuracy.

# 4. You decide to switch
claude-use-opus

# 5. Restart Claude Code

# 6. Complete the hard task with Opus 4.6

# 7. Switch back to save money
claude-use-deepseek

# 8. Restart Claude Code

# 9. Continue with remaining work on DeepSeek
```

---

## 🔍 Model Details

### DeepSeek v3.2 (Default Sonnet)
- **Cost**: $0.0003/M avg
- **Best for**: General coding, scripting, docs, most tasks
- **Strengths**: Cost-effective, fast, good quality
- **$60 gets**: ~180M tokens

### DeepSeek R1 (Default Opus)
- **Cost**: $0.002/M avg
- **Best for**: Reasoning tasks, problem-solving
- **Strengths**: Extended thinking, logical analysis
- **$60 gets**: ~30M tokens

### DeepSeek R1 Free (Default Haiku)
- **Cost**: FREE!
- **Best for**: Simple queries, testing, experiments
- **Strengths**: Zero cost, unlimited usage
- **$60 gets**: Unlimited

### Claude Opus 4.6 (When Suggested)
- **Cost**: $0.015/M avg
- **Best for**: Critical tasks, hard problems, architecture
- **Strengths**: Most capable, best at complex reasoning
- **$60 gets**: ~4M tokens

---

## 🚨 Important Notes

1. **Restart Required**: Changes only apply after restarting Claude Code
2. **Session Persistence**: Model selection persists until you change it
3. **Cost Awareness**: Check `claude-model-status` before long sessions
4. **Trust Claude**: When it suggests Opus, there's usually a good reason
5. **Switch Back**: Always remember to switch back to DeepSeek after!

---

## 📚 Additional Resources

- Full model catalog: `docs/OPENROUTER_MODELS.md`
- Project instructions: `CLAUDE.md`
- Memory file: `~/.claude/projects/.../memory/MEMORY.md`

---

**Last Updated**: 2026-02-11
