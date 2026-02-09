# Shared Tooling & Best Practices Reference

All Atomik Bot agents should read this file at the start of any session to stay
current on the tools and patterns available in the Claude Code ecosystem.

---

## Skills

Skills are folders containing instructions, scripts, and resources that Claude
loads dynamically when relevant to a task. They live in `.claude/skills/`.

### When to Create a Skill
- When you find yourself repeating the same instructions across conversations
- When a workflow is reusable (e.g., "deploy a customer," "draft outreach email")
- When domain expertise should persist across sessions (brand guidelines, API conventions)

### Skill Structure
```
.claude/skills/<skill-name>/
├── SKILL.md           # Main instructions (required)
├── reference.md       # Detailed docs (loaded on demand)
├── examples/          # Example outputs
└── scripts/           # Executable scripts Claude can run
```

### SKILL.md Format
```yaml
---
name: skill-name
description: What this skill does and when to use it
disable-model-invocation: true   # Set true for manual-only workflows
allowed-tools: Read, Grep, Bash  # Restrict tools if needed
context: fork                    # Run in isolated subagent context
---

# Skill Instructions
Step-by-step instructions here...
Use $ARGUMENTS for passed arguments.
Use !`command` for dynamic context injection (runs before Claude sees it).
```

### Key Frontmatter Fields
| Field | Purpose |
|-------|---------|
| `name` | Lowercase, hyphens only. Becomes `/skill-name` command |
| `description` | Helps Claude decide when to auto-load the skill |
| `disable-model-invocation` | `true` = manual invoke only (use for side-effects like deploy) |
| `user-invocable` | `false` = Claude-only (background knowledge, not a command) |
| `allowed-tools` | Restrict which tools the skill can use |
| `context` | `fork` = run in isolated subagent context |
| `agent` | Which subagent type when `context: fork` (e.g., `Explore`, `Plan`) |
| `model` | Override model for this skill |

### Progressive Disclosure Pattern
Skills use three-level information loading:
1. **Metadata** (~100 tokens) — name/description loads into context automatically
2. **Full SKILL.md** (<5k tokens) — loads when Claude determines relevance
3. **Supporting files** — loaded only when explicitly needed

Keep SKILL.md under 500 lines. Move detailed reference to separate files.

### Best Practices for Skills
- Start with evaluation: test agents, identify gaps, build skills incrementally
- Structure for scale: split large skills, keep concerns separate
- Have Claude capture successful approaches into reusable skills during work
- Request self-reflection when skills underperform
- Only install skills from trusted sources — review all bundled code

---

## MCP Servers (Model Context Protocol)

MCP servers connect Claude Code to external tools, databases, and APIs.
Configure with `claude mcp add`.

### Adding MCP Servers
```bash
# Remote HTTP server (recommended for cloud services)
claude mcp add --transport http <name> <url>

# Remote SSE server (deprecated, use HTTP)
claude mcp add --transport sse <name> <url>

# Local stdio server
claude mcp add --transport stdio <name> -- <command> [args...]

# With environment variables
claude mcp add --transport stdio --env API_KEY=value <name> -- npx -y <package>

# With auth header
claude mcp add --transport http <name> <url> --header "Authorization: Bearer token"
```

### Managing Servers
```bash
claude mcp list              # List all configured servers
claude mcp get <name>        # Get server details
claude mcp remove <name>     # Remove a server
/mcp                         # Check status within Claude Code (also for OAuth)
```

### MCP Scopes
| Scope | Flag | Stored In | Available To |
|-------|------|-----------|-------------|
| **Local** | `--scope local` (default) | `~/.claude.json` | You, this project |
| **Project** | `--scope project` | `.mcp.json` (commit to git) | Team, this project |
| **User** | `--scope user` | `~/.claude.json` | You, all projects |

### Useful MCP Servers for This Project
| Server | Use Case | Install |
|--------|----------|---------|
| **GitHub** | PR reviews, issues | `claude mcp add --transport http github https://api.githubcopilot.com/mcp/` |
| **Sentry** | Error monitoring | `claude mcp add --transport http sentry https://mcp.sentry.dev/mcp` |
| **Notion** | Documentation | `claude mcp add --transport http notion https://mcp.notion.com/mcp` |
| **PostgreSQL** | Database queries (Phase 2) | `claude mcp add --transport stdio db -- npx -y @bytebase/dbhub --dsn "..."` |
| **Slack** | Team communication | Check MCP registry for latest |
| **Stripe** | Billing (Phase 2) | `claude mcp add --transport http stripe https://mcp.stripe.com` |

### MCP Tips
- Use `/mcp` inside Claude Code to authenticate OAuth-based servers
- Set `MCP_TIMEOUT=10000` for slow-starting servers
- Set `MAX_MCP_OUTPUT_TOKENS=50000` if outputs are truncated
- MCP resources can be referenced with `@server:protocol://path`
- Tool Search auto-activates when tools exceed 10% of context

---

## Plugins

Plugins bundle skills, hooks, subagents, and MCP servers into installable units.

### Managing Plugins
```bash
/plugin                                          # Browse marketplace
/plugin marketplace add anthropics/skills        # Add a marketplace
/plugin install <skill>@<marketplace>            # Install from marketplace
```

### Available Plugin Categories
- Document manipulation (PDF, DOCX, PPTX, XLSX)
- Code intelligence (language-specific symbol navigation)
- Productivity and workflow automation
- Enterprise search and integrations

### When to Use Plugins vs. Skills
- **Plugins**: Pre-built, community/Anthropic maintained, install and go
- **Skills**: Custom, project-specific, you write and maintain

---

## Claude Code Best Practices

### Context Management (Most Important)
- **Context is your most valuable resource.** Performance degrades as context fills.
- Use `/clear` between unrelated tasks
- Use subagents for investigation to keep main context clean
- Run `/compact` or `/compact Focus on X` to summarize and free space
- Track context usage with a custom status line

### Verification (Highest Leverage)
- Always provide tests, screenshots, or expected outputs so Claude can self-verify
- Invest in making verification rock-solid
- Address root causes, don't suppress errors

### Workflow Pattern
1. **Explore** — Read files, understand context (Plan Mode)
2. **Plan** — Create detailed implementation plan
3. **Implement** — Write code with verification
4. **Commit** — Descriptive message, create PR

Skip planning for trivial tasks (typos, small fixes).

### Prompting
- Reference specific files, mention constraints, point to example patterns
- Use `@` to reference files directly
- Paste images, give URLs, pipe data with `cat file | claude`
- Let Claude interview you for complex features (AskUserQuestion)
- Lead with THEIR pain, not our product (for outreach agents)

### Session Management
- `Esc` to stop mid-action (context preserved)
- `Esc + Esc` or `/rewind` to restore checkpoints
- `claude --continue` to resume last session
- `claude --resume` to pick from recent sessions
- `/rename` sessions for easy retrieval

### Scaling Patterns
- Run multiple Claude sessions in parallel for independent tasks
- Writer/Reviewer pattern: one session writes, another reviews
- Fan out with `claude -p` for batch operations
- Use `--allowedTools` to scope permissions for unattended runs

### Common Failure Patterns to Avoid
| Pattern | Fix |
|---------|-----|
| Kitchen sink session (mixed unrelated tasks) | `/clear` between tasks |
| Correcting over and over (3+ failed attempts) | `/clear` and rewrite prompt with learnings |
| Over-specified CLAUDE.md (too long, ignored) | Prune ruthlessly — if Claude does it right without the rule, remove it |
| Trust-then-verify gap (no tests) | Always provide verification criteria |
| Infinite exploration (scoping too broad) | Use subagents or scope investigations narrowly |

### Using CLI Tools
- Install `gh` for GitHub operations (avoids rate limits)
- Claude can learn new CLI tools: "Use 'tool --help' to learn about it, then use it to..."
- Set up hooks for actions that must happen every time (`/hooks`)

---

## Creating Skills for This Project

When any agent identifies a reusable workflow, create a skill for it:

```bash
mkdir -p .claude/skills/<skill-name>
```

Write `SKILL.md` following the format above. Recommended skills to build:

| Skill | Purpose | Agent That Should Build It |
|-------|---------|--------------------------|
| `deploy-partner` | Automated design partner deployment | devops-engineer |
| `draft-outreach` | Personalized outreach email drafting | outreach-manager |
| `workspace-setup` | Configure a new customer workspace | product-engineer |
| `security-audit` | Run security hardening checklist | devops-engineer |
| `session-open` | Chief of Staff session start workflow | chief-of-staff |
| `session-close` | Chief of Staff session end workflow | chief-of-staff |
| `architecture-review` | ADR-based architecture review | technical-architect |

Agents: when you identify a repeated workflow during your work, propose creating
a skill for it. Skills compound in value over time.
