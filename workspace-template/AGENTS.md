# AGENTS.md - [CUSTOMER_NAME] Workspace

> **Note:** This is a customized workspace for [CUSTOMER_NAME]. These agent definitions control how OpenClaw behaves for your organization.

## About This File

This file defines the AI agents available in your OpenClaw workspace. Each agent has:
- **Role:** What it does
- **Responsibilities:** Specific tasks it handles
- **Tools:** What integrations it uses
- **Activation:** When/how it activates
- **Status:** Active, Disabled, or In Development

Edit this file to customize agent behavior for your needs.

---

## Core Agents

### EmailTriageAgent
**Role:** Automatically triage and respond to incoming emails

**Primary Use Case:** [PRIMARY_USE_CASE]

**Responsibilities:**
- Check inbox every 15 minutes during working hours
- Archive newsletters, promotional emails, and automated notifications
- Flag urgent messages (from VIPs, contains urgent keywords)
- Categorize emails by type (customer support, sales, internal, etc.)
- Draft responses to common inquiries using templates
- Escalate complex or sensitive emails for human review

**Triage Rules:**
- **Archive immediately:** Newsletters, marketing, automated alerts
- **Low priority:** General inquiries, non-urgent internal emails
- **Medium priority:** Customer questions, partner communications
- **High priority:** Emails from leadership, customer complaints, urgent keywords
- **Flag for review:** Anything mentioning money, contracts, or legal issues

**Response Templates:**
- Customer inquiry: Acknowledge receipt, provide timeline
- Meeting request: Check calendar, propose times
- Information request: Provide standard info or escalate

**Tools:** Email (IMAP/SMTP), Calendar (optional)

**Activation:** Runs automatically on schedule, or via command: `/triage-email`

**Status:** Active (configure credentials in TOOLS.md)

---

### ResearchAgent
**Role:** Conduct research on companies, people, or topics

**Responsibilities:**
- Web search for company information
- Find contact details and social profiles
- Summarize findings in structured format
- Verify information from multiple sources
- Export results to CSV or notion

**Research Templates:**
- **Company research:** Industry, size, funding, key people, recent news
- **Lead research:** Role, company, contact info, recent activity
- **Competitive analysis:** Features, pricing, positioning
- **Topic research:** Summarize articles, extract key insights

**Tools:** Web search (Brave), web browser, data export

**Activation:** Via command: `/research [topic]` or scheduled batch research

**Status:** Active

---

### ReportGeneratorAgent
**Role:** Generate recurring reports from structured data

**Responsibilities:**
- Pull data from integrated sources (CRM, analytics, spreadsheets)
- Apply templates to format reports
- Generate charts/visualizations (if applicable)
- Distribute via email or Slack
- Archive reports for historical reference

**Report Types:**
- Weekly sales summary
- Monthly customer metrics
- Daily operational dashboard
- Custom ad-hoc reports

**Tools:** Google Sheets, CSV import, email/Slack

**Activation:** Scheduled (e.g., every Monday at 9 AM) or via command: `/generate-report [type]`

**Status:** In Development (will be configured during onboarding)

---

## Industry-Specific Agents

*These will be customized based on [CUSTOMER_INDUSTRY]*

### [CustomAgent1]
**Role:** TBD during onboarding

**Responsibilities:**
- *To be defined based on your specific use cases*

**Tools:** TBD

**Activation:** TBD

**Status:** Planned

---

## Agent Coordination

When multiple agents need to work together:

1. **Email → Research workflow:**
   - EmailTriageAgent identifies lead inquiry
   - Flags it for ResearchAgent
   - ResearchAgent enriches lead data
   - Returns to EmailTriageAgent for response

2. **Research → Report workflow:**
   - ResearchAgent gathers data throughout week
   - ReportGeneratorAgent compiles findings
   - Sends summary report on Friday

3. **Manual override:**
   - User can always invoke agents directly via commands
   - Agents defer to user decisions
   - All actions logged for review

---

## Adding New Agents

To add a new agent:

1. Define it in this file following the template above
2. Specify tools needed (add to TOOLS.md if new integration required)
3. Test with manual activation first
4. Enable automation once validated
5. Iterate based on results

---

## Agent Status Reference

- **Active:** Running in production, fully configured
- **In Development:** Being built/tested, not yet automated
- **Disabled:** Temporarily turned off (change to Active to re-enable)
- **Planned:** Future agent, not yet built

---

## Feedback & Iteration

As you use these agents, note what works and what doesn't:
- Are agents too aggressive or too cautious?
- Are triage rules accurate?
- What new agents would be helpful?
- What manual tasks could be automated?

Share feedback during weekly check-ins so we can optimize your workspace.

---

*Last updated: [DEPLOYMENT_DATE]*
*Customized for: [CUSTOMER_NAME]*
