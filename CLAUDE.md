# Claude Code Project Instructions

## Intelligent Model Switching

### Default Configuration
- **Default models**: DeepSeek (cost-saving mode)
  - Sonnet tier: `deepseek/deepseek-v3.2` (~$0.0003/M)
  - Opus tier: `deepseek/deepseek-r1` (~$0.002/M)
  - Haiku tier: `deepseek/deepseek-r1-0528:free` (FREE)

### When to Suggest Opus 4.6

**IMPORTANT**: You should proactively suggest switching to `anthropic/claude-opus-4.6` when you detect ANY of these scenarios:

#### 1. **Complex Architecture/System Design**
- Designing multi-component systems
- Making architectural decisions with long-term implications
- Refactoring large codebases
- Planning database schema changes that affect multiple tables

#### 2. **Hard Coding Problems**
- Debugging obscure errors with limited information
- Implementing complex algorithms (graph algorithms, optimization, parsing)
- Working with unfamiliar APIs or frameworks
- Code requiring deep domain knowledge (security, cryptography, distributed systems)
- Performance-critical optimizations

#### 3. **Data Transformation & Processing**
- Complex data migrations
- Writing intricate SQL queries with multiple joins/subqueries
- Building data pipelines with edge cases
- Parsing/transforming complex file formats

#### 4. **Critical Infrastructure**
- Security hardening scripts
- Production deployment automation
- Database migrations
- Anything that could cause data loss or downtime if wrong

#### 5. **User Explicitly Signals Difficulty**
- User says "this is tricky", "having trouble", "stuck on"
- Multiple failed attempts at solving the same problem
- User asks for help after trying themselves

### How to Suggest the Switch

When you detect one of the above scenarios, respond with:

```
🧠 **Opus 4.6 Recommended**: This task involves [reason]. I recommend switching to Claude Opus 4.6 for better accuracy.

To switch: Run `claude-use-opus` in your terminal, then restart this Claude Code session.

Alternatively, I can proceed with DeepSeek—it may take a bit more iteration.

What would you prefer?
```

### After Complex Task Completion

When the hard task is done, remind the user to switch back:

```
✅ Task complete! You can switch back to cost-saving mode with: `claude-use-deepseek`
```

### Quick Reference Commands

User can run these in their shell:
- `claude-use-deepseek` - Switch to DeepSeek (cost-saving)
- `claude-use-opus` - Switch to Opus 4.6 (max quality)
- `claude-use-claude` - Switch to Claude mixed (balanced)
- `claude-use-gpt` - Switch to GPT models
- `claude-model-status` - Check current model config

**Note**: After running a switch command, user must restart Claude Code for changes to take effect.

---

## Cost Tracking

With $60 OpenRouter credit:
- **DeepSeek v3.2**: ~180M tokens (ultra efficient!)
- **DeepSeek R1 (free)**: Unlimited tokens
- **Claude Opus 4.6**: ~4M tokens (use sparingly for hard problems)
- **Claude Sonnet 4.5**: ~6.7M tokens (balanced)

Strategy: Use DeepSeek by default, switch to Opus for critical/hard tasks, switch back after.
