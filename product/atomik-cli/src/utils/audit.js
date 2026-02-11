/**
 * audit.js — Append-only audit logger for Atomik CLI
 *
 * Writes JSON lines to ~/.atomik/audit.log.
 * Every operator action that touches customer infrastructure is logged here.
 * Format: one JSON object per line (JSONL) for easy parsing.
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

/**
 * Get the path to the audit log file.
 * @returns {string} Absolute path to ~/.atomik/audit.log
 */
function getAuditLogPath() {
  return path.join(os.homedir(), '.atomik', 'audit.log');
}

/**
 * Log an action to the append-only audit trail.
 *
 * @param {string} action - What was done (e.g., "init", "health-check", "workspace-sync")
 * @param {string|null} customer - Customer name, or null for system-level actions
 * @param {string} details - Human-readable description of what happened
 * @param {string} result - Outcome: "success", "failure", "warning"
 */
export function logAudit(action, customer, details, result) {
  const entry = {
    timestamp: new Date().toISOString(),
    action,
    customer: customer || null,
    details,
    result,
  };

  const logPath = getAuditLogPath();

  try {
    // Ensure the parent directory exists
    const logDir = path.dirname(logPath);
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true, mode: 0o700 });
    }

    // Append the JSON line (newline-delimited)
    fs.appendFileSync(logPath, JSON.stringify(entry) + '\n', { mode: 0o600 });
  } catch (err) {
    // Audit logging should never crash the CLI — warn and continue
    console.error(`Warning: Failed to write audit log: ${err.message}`);
  }
}
