/**
 * lint.js — Workspace file lint engine
 *
 * Validates that a workspace directory meets the Atomik quality standards.
 * This is a proprietary feature — the lint rules encode our knowledge of
 * what makes a good workspace configuration.
 *
 * Returns an array of rule results that the CLI command formats for display.
 */

import fs from 'node:fs';
import path from 'node:path';

/** The 6 required workspace files */
const REQUIRED_FILES = [
  'README.md',
  'AGENTS.md',
  'SOUL.md',
  'IDENTITY.md',
  'TOOLS.md',
  'USER.md',
];

/**
 * Run all lint rules against a workspace directory.
 *
 * @param {string} workspacePath - Absolute path to the workspace directory
 * @returns {Array<{rule: string, passed: boolean, message: string}>} Array of rule results
 */
export function lintWorkspace(workspacePath) {
  if (!fs.existsSync(workspacePath)) {
    throw new Error(`Workspace directory not found: ${workspacePath}`);
  }

  if (!fs.statSync(workspacePath).isDirectory()) {
    throw new Error(`Not a directory: ${workspacePath}`);
  }

  const results = [];

  // Rule 1: All 6 required files exist
  results.push(checkRequiredFiles(workspacePath));

  // Rule 2: No unfilled [PLACEHOLDER] tokens
  results.push(checkNoPlaceholders(workspacePath));

  // Rule 3: AGENTS.md has at least one agent mode defined
  results.push(checkAgentModes(workspacePath));

  // Rule 4: SOUL.md has required personality fields
  results.push(checkSoulFields(workspacePath));

  // Rule 5: USER.md has timezone and working hours
  results.push(checkUserFields(workspacePath));

  // Rule 6: TOOLS.md references at least one integration
  results.push(checkToolsIntegrations(workspacePath));

  // Rule 7: IDENTITY.md has authority levels
  results.push(checkIdentityAuthority(workspacePath));

  return results;
}

/**
 * Rule 1: Check that all 6 required files exist.
 */
function checkRequiredFiles(workspacePath) {
  const missing = [];

  for (const file of REQUIRED_FILES) {
    const filePath = path.join(workspacePath, file);
    if (!fs.existsSync(filePath)) {
      missing.push(file);
    }
  }

  if (missing.length === 0) {
    return {
      rule: 'required-files',
      passed: true,
      message: 'All 6 required files present (README, AGENTS, SOUL, IDENTITY, TOOLS, USER)',
    };
  }

  return {
    rule: 'required-files',
    passed: false,
    message: `Missing required files: ${missing.join(', ')}`,
  };
}

/**
 * Rule 2: Check that no [PLACEHOLDER] tokens remain unfilled.
 * Scans all .md files for patterns like [COMPANY_NAME], [YOUR_TIMEZONE], etc.
 */
function checkNoPlaceholders(workspacePath) {
  const placeholderPattern = /\[[A-Z_]{2,}\]/g;
  const found = [];

  for (const file of REQUIRED_FILES) {
    const filePath = path.join(workspacePath, file);
    if (!fs.existsSync(filePath)) continue;

    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      const matches = content.match(placeholderPattern);
      if (matches) {
        for (const match of matches) {
          found.push(`${file}: ${match}`);
        }
      }
    } catch {
      // Skip files we cannot read
    }
  }

  if (found.length === 0) {
    return {
      rule: 'no-placeholders',
      passed: true,
      message: 'No unfilled [PLACEHOLDER] tokens found',
    };
  }

  return {
    rule: 'no-placeholders',
    passed: false,
    message: `Found ${found.length} unfilled placeholder(s): ${found.slice(0, 3).join(', ')}${found.length > 3 ? '...' : ''}`,
  };
}

/**
 * Rule 3: AGENTS.md has at least one agent mode defined.
 * Looks for ## or ### headings containing "mode" or "agent", or lines with "Trigger:" fields.
 */
function checkAgentModes(workspacePath) {
  const filePath = path.join(workspacePath, 'AGENTS.md');
  if (!fs.existsSync(filePath)) {
    return {
      rule: 'agent-modes',
      passed: false,
      message: 'AGENTS.md not found — cannot check for agent modes',
    };
  }

  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');

    // Look for agent mode headings or trigger definitions
    const hasAgentHeading = lines.some((line) => {
      const headingMatch = /^#{2,3}\s+.+/i.test(line);
      if (!headingMatch) return false;
      return /mode|agent/i.test(line);
    });

    const hasTriggerField = lines.some((line) => /^\s*\*?\s*\*?Trigger\*?\s*:/i.test(line));

    if (hasAgentHeading || hasTriggerField) {
      return {
        rule: 'agent-modes',
        passed: true,
        message: 'AGENTS.md defines at least one agent mode',
      };
    }

    return {
      rule: 'agent-modes',
      passed: false,
      message: 'AGENTS.md has no agent mode definitions (expected ## headings with "mode" or "agent", or "Trigger:" fields)',
    };
  } catch {
    return {
      rule: 'agent-modes',
      passed: false,
      message: 'AGENTS.md could not be read',
    };
  }
}

/**
 * Rule 4: SOUL.md contains Tone, Verbosity, and Proactivity fields.
 */
function checkSoulFields(workspacePath) {
  const filePath = path.join(workspacePath, 'SOUL.md');
  if (!fs.existsSync(filePath)) {
    return {
      rule: 'soul-fields',
      passed: false,
      message: 'SOUL.md not found — cannot check personality fields',
    };
  }

  try {
    const content = fs.readFileSync(filePath, 'utf-8').toLowerCase();
    const requiredFields = ['tone:', 'verbosity:', 'proactivity:'];
    const missing = requiredFields.filter((field) => !content.includes(field));

    if (missing.length === 0) {
      return {
        rule: 'soul-fields',
        passed: true,
        message: 'SOUL.md contains Tone, Verbosity, and Proactivity fields',
      };
    }

    return {
      rule: 'soul-fields',
      passed: false,
      message: `SOUL.md missing: ${missing.map((f) => f.replace(':', '')).join(', ')}`,
    };
  } catch {
    return {
      rule: 'soul-fields',
      passed: false,
      message: 'SOUL.md could not be read',
    };
  }
}

/**
 * Rule 5: USER.md contains timezone and working hours.
 */
function checkUserFields(workspacePath) {
  const filePath = path.join(workspacePath, 'USER.md');
  if (!fs.existsSync(filePath)) {
    return {
      rule: 'user-fields',
      passed: false,
      message: 'USER.md not found — cannot check user profile fields',
    };
  }

  try {
    const content = fs.readFileSync(filePath, 'utf-8').toLowerCase();
    const issues = [];

    if (!content.includes('timezone')) {
      issues.push('timezone');
    }
    if (!content.includes('working hours')) {
      issues.push('working hours');
    }

    if (issues.length === 0) {
      return {
        rule: 'user-fields',
        passed: true,
        message: 'USER.md contains timezone and working hours',
      };
    }

    return {
      rule: 'user-fields',
      passed: false,
      message: `USER.md missing: ${issues.join(', ')}`,
    };
  } catch {
    return {
      rule: 'user-fields',
      passed: false,
      message: 'USER.md could not be read',
    };
  }
}

/**
 * Rule 6: TOOLS.md references at least one integration.
 * Looks for mentions of Email, Slack, CRM, or Calendar.
 */
function checkToolsIntegrations(workspacePath) {
  const filePath = path.join(workspacePath, 'TOOLS.md');
  if (!fs.existsSync(filePath)) {
    return {
      rule: 'tools-integrations',
      passed: false,
      message: 'TOOLS.md not found — cannot check integrations',
    };
  }

  try {
    const content = fs.readFileSync(filePath, 'utf-8').toLowerCase();
    const integrations = ['email', 'slack', 'crm', 'calendar'];
    const found = integrations.filter((i) => content.includes(i));

    if (found.length > 0) {
      return {
        rule: 'tools-integrations',
        passed: true,
        message: `TOOLS.md references integrations: ${found.join(', ')}`,
      };
    }

    return {
      rule: 'tools-integrations',
      passed: false,
      message: 'TOOLS.md does not reference any integrations (expected: Email, Slack, CRM, or Calendar)',
    };
  } catch {
    return {
      rule: 'tools-integrations',
      passed: false,
      message: 'TOOLS.md could not be read',
    };
  }
}

/**
 * Rule 7: IDENTITY.md contains authority levels.
 * Looks for "Autonomous", "Draft", or "Escalate" keywords.
 */
function checkIdentityAuthority(workspacePath) {
  const filePath = path.join(workspacePath, 'IDENTITY.md');
  if (!fs.existsSync(filePath)) {
    return {
      rule: 'identity-authority',
      passed: false,
      message: 'IDENTITY.md not found — cannot check authority levels',
    };
  }

  try {
    const content = fs.readFileSync(filePath, 'utf-8').toLowerCase();
    const authorityTerms = ['autonomous', 'draft', 'escalate'];
    const found = authorityTerms.filter((term) => content.includes(term));

    if (found.length > 0) {
      return {
        rule: 'identity-authority',
        passed: true,
        message: `IDENTITY.md defines authority levels: ${found.join(', ')}`,
      };
    }

    return {
      rule: 'identity-authority',
      passed: false,
      message: 'IDENTITY.md missing authority levels (expected: Autonomous, Draft, or Escalate)',
    };
  } catch {
    return {
      rule: 'identity-authority',
      passed: false,
      message: 'IDENTITY.md could not be read',
    };
  }
}
