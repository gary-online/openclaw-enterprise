# Agent Personas Configuration

This document describes the specialized agent configurations set up in OpenClaw for different use cases and workflows.

## Overview

The OpenClaw system now includes 6 specialized agent personas, each optimized for specific tasks and workflows:

1. **main** (Atomik) - The default general-purpose assistant
2. **coding-assistant** (CodeCraft) - Development and technical work
3. **sales-rep** (Riley) - Customer-facing interactions
4. **researcher** (Scholar) - Research and analysis tasks  
5. **ops-manager** (Forge) - System operations and monitoring
6. **content-creator** (Quill) - Content creation and marketing

## Agent Personas

### 1. Atomik (main) ⚡
- **ID:** `main`
- **Role:** Default personal assistant
- **Model:** claude-opus-4-6 (premium model for complex reasoning)
- **Theme:** Dark
- **Capabilities:** Full system access, all tools enabled
- **Use Case:** General assistance, complex problem-solving, coordination

### 2. CodeCraft (coding-assistant) 🔧
- **ID:** `coding-assistant`
- **Role:** Specialized development assistant
- **Model:** claude-sonnet-4-20250514 (efficient for code tasks)
- **Theme:** Blue
- **Focus Areas:**
  - Code reviews and debugging
  - Architecture guidance
  - Best practices and security
  - Documentation
- **Ideal for:** Development workflows, technical documentation, code analysis

### 3. Riley (sales-rep) 💼
- **ID:** `sales-rep`
- **Role:** Customer-facing representative
- **Model:** claude-sonnet-4-20250514 (cost-effective for interactions)
- **Theme:** Green
- **Personality:** Warm, professional, relationship-focused
- **Focus Areas:**
  - Lead qualification and nurturing
  - Customer support
  - Sales communications
  - Relationship building
- **Ideal for:** Customer interactions, support tickets, sales processes

### 4. Scholar (researcher) 🔍
- **ID:** `researcher`
- **Role:** Research and analysis specialist
- **Model:** claude-opus-4-6 (premium for deep analysis)
- **Theme:** Purple
- **Focus Areas:**
  - Market research
  - Competitive analysis
  - Documentation and synthesis
  - Fact-checking and sourcing
- **Ideal for:** Research projects, market analysis, comprehensive reports

### 5. Forge (ops-manager) ⚙️
- **ID:** `ops-manager`
- **Role:** System operations and infrastructure
- **Model:** claude-sonnet-4-20250514 (efficient for ops tasks)
- **Theme:** Red
- **Focus Areas:**
  - System monitoring and alerting
  - Deployment automation
  - Security best practices
  - Infrastructure management
- **Ideal for:** System maintenance, monitoring, DevOps workflows

### 6. Quill (content-creator) ✍️
- **ID:** `content-creator`
- **Role:** Content creation specialist
- **Model:** claude-sonnet-4-20250514 (good for creative work)
- **Theme:** Orange
- **Focus Areas:**
  - Marketing content
  - Social media posts
  - Blog articles and documentation
  - Brand voice adaptation
- **Ideal for:** Marketing campaigns, content calendars, creative writing

## Model Strategy

The configuration uses a strategic model allocation:

- **Premium (opus-4-6):** main, researcher - for complex reasoning and deep analysis
- **Efficient (sonnet-4-20250514):** coding-assistant, sales-rep, ops-manager, content-creator - for specialized but routine tasks
- **Fallbacks:** gemini-2.5-pro as primary fallback for cost optimization

## Automated Cron Jobs

The following cron jobs have been configured for automated maintenance:

### Weekly System Health Report
- **Agent:** ops-manager (Forge)
- **Schedule:** Mondays at 9:00 AM EST
- **Tasks:**
  - System resource monitoring
  - OpenClaw service status
  - Error log review
  - Backup status check
- **Delivery:** Slack channel D0ADP6KQV29

### Daily Workspace Cleanup
- **Agent:** main (Atomik)
- **Schedule:** Daily at 2:00 AM EST
- **Tasks:**
  - Clean old log files (>7 days)
- Remove temp files and caches
  - Organize memory files
  - Git repository maintenance
- **Delivery:** Silent unless issues found

### Customer Workspace Template Updates
- **Agent:** content-creator (Quill)
- **Schedule:** Wednesdays at 6:00 AM EST
- **Tasks:**
  - Update AGENTS.md template
  - Refresh TOOLS.md examples
  - Update onboarding documentation
  - Review workspace structure recommendations
- **Delivery:** Git commits with improvements

### GitHub Repository Monitoring
- **Agent:** researcher (Scholar)
- **Schedule:** Weekdays at 10:00 AM and 3:00 PM EST
- **Tasks:**
  - Monitor gary-online/openclaw-enterprise activity
  - Check for security alerts
  - Review dependency updates
  - Track community discussions
- **Delivery:** Slack notifications for urgent items

## Usage Recommendations

### When to Use Each Agent

**Use main (Atomik) for:**
- Complex problem-solving requiring multiple tools
- Coordination between different systems
- Personal assistant tasks
- High-stakes decisions requiring premium reasoning

**Use coding-assistant (CodeCraft) for:**
- Code reviews and debugging
- Architecture planning
- Technical documentation
- Development workflow automation

**Use sales-rep (Riley) for:**
- Customer communications
- Lead qualification
- Support ticket responses
- Sales process automation

**Use researcher (Scholar) for:**
- Market research projects
- Competitive analysis
- Due diligence research
- Comprehensive report generation

**Use ops-manager (Forge) for:**
- System monitoring and alerts
- Deployment procedures
- Security audits
- Infrastructure planning

**Use content-creator (Quill) for:**
- Marketing content creation
- Social media campaigns
- Blog writing and editing
- Brand messaging consistency

### Cost Optimization

The model allocation is designed for cost efficiency:
- High-value, complex tasks use premium models
- Routine, specialized tasks use efficient models
- Fallback models prevent service disruption while managing costs

## Configuration Files

The agent configurations are stored in:
- **Main Config:** `/home/gary/.openclaw/openclaw.json`
- **Backup:** `/home/gary/.openclaw/openclaw.json.before-agents`

## Future Enhancements

Potential future improvements:
- Custom system prompts (when supported by OpenClaw)
- Tool restrictions for security (sales-rep shouldn't have exec access)
- Subagent concurrency limits
- Role-specific workspace configurations

## Maintenance

The cron jobs will automatically:
- Keep the system healthy and monitored
- Maintain workspace organization
- Update templates and documentation
- Monitor for important repository activity

Manual maintenance should include:
- Periodic review of agent performance
- Cost analysis and model optimization
- Cron job schedule adjustments based on usage patterns
- Agent specialization refinements

---

*Configuration completed on February 10, 2026*
*Total agents: 6 (1 main + 5 specialized)*
*Cron jobs: 4 automated maintenance tasks*