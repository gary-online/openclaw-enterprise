/**
 * sync.js — Workspace Safe Sync Protocol
 *
 * Implements the 8-step protocol for safely pushing workspace files
 * to a customer VM:
 *   1. Lint local workspace
 *   2. Load customer + SSH connect
 *   3. Backup remote workspace
 *   4. Diff local vs remote
 *   5. Type-customer-name confirmation
 *   6. Push changed files via SFTP
 *   7. SHA256 checksum verification (auto-rollback on mismatch)
 *   8. Cleanup old backups (keep last 5)
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import chalk from 'chalk';
import { lintWorkspace } from './lint.js';
import { getCustomer, saveCustomer } from '../config.js';
import { connect, exec, sftp, disconnect, downloadString, uploadString } from '../ssh.js';
import { logAudit } from '../../utils/audit.js';
import { ask, closePrompts } from '../../utils/prompt.js';
import { log } from '../../utils/logger.js';

/** The 6 workspace files that can be synced */
const WORKSPACE_FILES = [
  'README.md',
  'AGENTS.md',
  'SOUL.md',
  'IDENTITY.md',
  'TOOLS.md',
  'USER.md',
];

/**
 * Sync a local workspace directory to a customer VM.
 *
 * @param {string} customerName - Customer identifier
 * @param {string} workspacePath - Absolute path to local workspace directory
 * @param {Object} [options]
 * @param {boolean} [options.dryRun=false] - Show diff but don't push
 * @returns {Promise<void>}
 */
export async function syncWorkspace(customerName, workspacePath, options = {}) {
  const dryRun = options.dryRun || false;

  // ── Step 1: Lint local workspace ──────────────────────────────
  log.info('Step 1/8: Lint local workspace');
  const lintResults = lintWorkspace(workspacePath);
  const failures = lintResults.filter((r) => !r.passed);

  if (failures.length > 0) {
    for (const f of failures) {
      log.error(`  ${f.message}`);
    }
    logAudit('workspace-sync', customerName, `Lint failed: ${failures.length} rule(s)`, 'failure');
    throw new Error(
      `Workspace lint failed (${failures.length} issue${failures.length > 1 ? 's' : ''}). Fix issues before syncing.`
    );
  }
  log.success('Lint passed');

  // ── Step 2: Load customer + SSH connect ───────────────────────
  log.info('Step 2/8: Connect to customer VM');
  const customer = getCustomer(customerName);
  if (!customer) {
    throw new Error(`Customer '${customerName}' not found. Run 'atomik health' to see configured customers.`);
  }

  if (customer.status && customer.status !== 'active') {
    throw new Error(`Customer '${customerName}' status is '${customer.status}' (expected 'active')`);
  }

  const ip = customer.deployment?.ip;
  if (!ip) {
    throw new Error(`Customer '${customerName}' has no deployment.ip configured`);
  }

  const sshUser = customer.deployment?.sshUser || 'gary';
  const sshKeyPath = customer.deployment?.sshKeyPath?.replace('~', process.env.HOME) || null;
  if (!sshKeyPath) {
    throw new Error(`Customer '${customerName}' has no deployment.sshKeyPath configured`);
  }

  const remoteWorkspace = customer.deployment?.workspacePath || '/home/openclaw/.openclaw/workspace';

  let conn = null;
  let sftpClient = null;

  try {
    conn = await connect(ip, sshUser, sshKeyPath, { timeout: 15_000 });
    sftpClient = await sftp(conn);
    log.success(`Connected to ${ip} as ${sshUser}`);

    // ── Step 3: Backup remote workspace ─────────────────────────
    log.info('Step 3/8: Backup remote workspace');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '').replace('T', '-').slice(0, 15);
    const backupDir = `${remoteWorkspace}/.backup/${timestamp}`;

    await exec(conn, `mkdir -p '${backupDir}'`);

    // Copy existing workspace .md files to backup (gracefully handle empty workspace)
    const lsResult = await exec(conn, `ls '${remoteWorkspace}'/*.md 2>/dev/null || true`);
    if (lsResult.stdout.trim()) {
      await exec(conn, `cp -a '${remoteWorkspace}'/*.md '${backupDir}/'`);
      log.success(`Backup created: .backup/${timestamp}/`);
    } else {
      log.info('No remote workspace files to backup (first sync)');
    }

    // ── Step 4: Diff local vs remote ────────────────────────────
    log.info('Step 4/8: Comparing local vs remote');
    log.blank();

    const changedFiles = [];

    for (const file of WORKSPACE_FILES) {
      const localFile = path.join(workspacePath, file);
      if (!fs.existsSync(localFile)) continue;

      const localContent = fs.readFileSync(localFile, 'utf-8');
      let remoteContent = '';

      try {
        remoteContent = await downloadString(sftpClient, `${remoteWorkspace}/${file}`);
      } catch {
        // File doesn't exist remotely — treat as new
      }

      if (localContent === remoteContent) continue;

      changedFiles.push({ file, localContent, remoteContent });

      // Display diff
      console.log(chalk.bold.white(`  ${file}:`));
      displayDiff(remoteContent, localContent);
      log.blank();
    }

    if (changedFiles.length === 0) {
      log.success('No changes detected — workspace is already in sync');
      logAudit('workspace-sync', customerName, 'No changes detected', 'success');
      return;
    }

    log.info(`${changedFiles.length} file(s) changed`);
    log.blank();

    // Dry-run stops here
    if (dryRun) {
      log.info(chalk.yellow('Dry run — no files were pushed'));
      logAudit('workspace-sync', customerName, `Dry run: ${changedFiles.length} file(s) would change`, 'success');
      return;
    }

    // ── Step 5: Type-customer-name confirmation ─────────────────
    log.info('Step 5/8: Confirmation');
    const answer = await ask(
      `Type the customer name to confirm sync (${chalk.cyan(customerName)})`,
      {
        validate: (val) => {
          if (val !== customerName) {
            return `Expected '${customerName}', got '${val}'`;
          }
          return null;
        },
      }
    );
    closePrompts();

    if (answer !== customerName) {
      log.warn('Sync cancelled');
      logAudit('workspace-sync', customerName, 'Cancelled by operator', 'warning');
      return;
    }

    // ── Step 6: Push files via SFTP ─────────────────────────────
    log.info(`Step 6/8: Pushing ${changedFiles.length} file(s)`);

    for (const { file, localContent } of changedFiles) {
      const remotePath = `${remoteWorkspace}/${file}`;
      await uploadString(sftpClient, localContent, remotePath, { mode: 0o644 });
      log.success(`  ${file}`);
    }

    // ── Step 7: SHA256 checksum verification ────────────────────
    log.info('Step 7/8: Verifying checksums');
    let checksumOk = true;

    for (const { file, localContent } of changedFiles) {
      const localHash = crypto.createHash('sha256').update(Buffer.from(localContent)).digest('hex');
      const remotePath = `${remoteWorkspace}/${file}`;
      const hashResult = await exec(conn, `sha256sum '${remotePath}'`);

      if (hashResult.code !== 0) {
        log.error(`  ${file}: checksum command failed`);
        checksumOk = false;
        continue;
      }

      const remoteHash = hashResult.stdout.split(/\s+/)[0];
      if (localHash !== remoteHash) {
        log.error(`  ${file}: MISMATCH (local=${localHash.slice(0, 12)}... remote=${remoteHash.slice(0, 12)}...)`);
        checksumOk = false;
      } else {
        log.success(`  ${file}: ${localHash.slice(0, 12)}...`);
      }
    }

    if (!checksumOk) {
      // Auto-rollback from backup
      log.warn('Checksum mismatch — rolling back from backup');
      await exec(conn, `cp -a '${backupDir}'/*.md '${remoteWorkspace}/'`);
      logAudit('workspace-sync', customerName, 'Checksum mismatch — auto-rollback from backup', 'failure');
      throw new Error('Checksum verification failed. Files have been rolled back from backup.');
    }

    // ── Step 8: Cleanup old backups ─────────────────────────────
    log.info('Step 8/8: Cleanup old backups');
    await exec(
      conn,
      `cd '${remoteWorkspace}/.backup' && ls -1dt */ 2>/dev/null | tail -n +6 | xargs -r rm -rf`
    );
    log.success('Keeping last 5 backups');

    // ── Post-sync ───────────────────────────────────────────────
    // Fix ownership (non-fatal if sudo not configured)
    const chownResult = await exec(
      conn,
      `sudo chown -R openclaw:openclaw '${remoteWorkspace}' 2>/dev/null || true`
    );
    if (chownResult.code !== 0) {
      log.warn('Could not fix file ownership (sudo not configured) — files may need manual chown');
    }

    // Update customer record
    if (!customer.workspace) {
      customer.workspace = {};
    }
    customer.workspace.lastSyncedAt = new Date().toISOString();
    saveCustomer(customerName, customer);

    logAudit(
      'workspace-sync',
      customerName,
      `Synced ${changedFiles.length} file(s): ${changedFiles.map((f) => f.file).join(', ')}`,
      'success'
    );

    log.blank();
    log.success(`Workspace synced to ${customerName} (${ip})`);
  } finally {
    disconnect(conn);
  }
}

/**
 * Display a line-by-line diff between two strings.
 * Uses LCS-based algorithm for accurate diffs. Green = additions, red = removals.
 * Context lines are shown in gray with ... collapsing.
 */
function displayDiff(oldText, newText) {
  const oldLines = oldText.split('\n');
  const newLines = newText.split('\n');

  // Compute LCS table
  const m = oldLines.length;
  const n = newLines.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (oldLines[i - 1] === newLines[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  // Backtrack to produce diff operations
  const ops = [];
  let i = m;
  let j = n;

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && oldLines[i - 1] === newLines[j - 1]) {
      ops.unshift({ type: 'context', line: oldLines[i - 1] });
      i--;
      j--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      ops.unshift({ type: 'add', line: newLines[j - 1] });
      j--;
    } else {
      ops.unshift({ type: 'remove', line: oldLines[i - 1] });
      i--;
    }
  }

  // Display with context collapsing (show 2 lines around changes)
  const CONTEXT = 2;
  const changeIndices = new Set();
  ops.forEach((op, idx) => {
    if (op.type !== 'context') {
      for (let k = Math.max(0, idx - CONTEXT); k <= Math.min(ops.length - 1, idx + CONTEXT); k++) {
        changeIndices.add(k);
      }
    }
  });

  let lastPrinted = -1;
  for (let idx = 0; idx < ops.length; idx++) {
    if (!changeIndices.has(idx)) continue;

    if (lastPrinted !== -1 && idx - lastPrinted > 1) {
      console.log(chalk.gray('    ...'));
    }

    const op = ops[idx];
    if (op.type === 'add') {
      console.log(chalk.green(`    + ${op.line}`));
    } else if (op.type === 'remove') {
      console.log(chalk.red(`    - ${op.line}`));
    } else {
      console.log(chalk.gray(`      ${op.line}`));
    }

    lastPrinted = idx;
  }
}
