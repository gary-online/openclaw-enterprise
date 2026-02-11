/**
 * workspace.js — Workspace operations command group
 *
 * Subcommands:
 *   lint [path]       — Validate workspace files against lint rules
 *   list-templates    — Show available workspace templates
 *   sync <customer>   — Sync workspace to customer VM
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import chalk from 'chalk';
import { lintWorkspace } from '../lib/workspace/lint.js';
import { listTemplates } from '../lib/workspace/templates.js';
import { syncWorkspace } from '../lib/workspace/sync.js';
import { log } from '../utils/logger.js';
import { logAudit } from '../utils/audit.js';

/**
 * Register the `atomik workspace` command group with Commander.
 * @param {import('commander').Command} program
 */
export function registerWorkspaceCommand(program) {
  const workspace = program
    .command('workspace')
    .description('Workspace operations — lint, sync, and manage templates');

  // --- lint subcommand ---
  workspace
    .command('lint')
    .argument('[path]', 'Path to workspace directory', '.')
    .description('Validate workspace files for completeness and correctness')
    .action(async (workspacePath) => {
      await runLint(workspacePath);
    });

  // --- list-templates subcommand ---
  workspace
    .command('list-templates')
    .description('Show available workspace templates')
    .action(async () => {
      await runListTemplates();
    });

  // --- sync subcommand ---
  workspace
    .command('sync')
    .argument('<customer>', 'Customer name to sync workspace to')
    .option('-w, --workspace <path>', 'Path to local workspace directory', '.')
    .option('--dry-run', 'Show diff without pushing changes')
    .description('Sync workspace files to a customer VM')
    .action(async (customer, options) => {
      await runSync(customer, options);
    });
}

/**
 * Run the workspace lint checks.
 */
async function runLint(workspacePath) {
  const resolvedPath = path.resolve(workspacePath);

  log.header('Workspace Lint');
  log.info(`Checking: ${resolvedPath}`);
  log.blank();

  try {
    const results = lintWorkspace(resolvedPath);

    // Display results
    let passCount = 0;
    let failCount = 0;

    for (const r of results) {
      if (r.passed) {
        passCount++;
        console.log(`  ${chalk.green('\u2714')} ${r.message}`);
      } else {
        failCount++;
        console.log(`  ${chalk.red('\u2716')} ${r.message}`);
      }
    }

    // Summary
    log.blank();
    const total = results.length;
    if (failCount === 0) {
      log.success(`${passCount}/${total} checks passed`);
    } else {
      log.warn(`${passCount}/${total} checks passed`);
    }

    logAudit(
      'workspace-lint',
      null,
      `Linted ${resolvedPath}: ${passCount}/${total} passed`,
      failCount === 0 ? 'success' : 'warning'
    );

    // Exit code 1 if any checks failed
    if (failCount > 0) {
      process.exitCode = 1;
    }
  } catch (err) {
    log.error(`Lint failed: ${err.message}`);
    logAudit('workspace-lint', null, `Lint failed: ${err.message}`, 'failure');
    process.exitCode = 1;
  }
}

/**
 * List available workspace templates.
 */
async function runListTemplates() {
  log.header('Available Workspace Templates');

  // Find workspace-template directory relative to CLI project or cwd
  const __filename = fileURLToPath(import.meta.url);
  const cliRoot = path.resolve(path.dirname(__filename), '..', '..');
  const monorepoRoot = path.resolve(cliRoot, '..');

  const templateDir = path.join(monorepoRoot, 'workspace-template');

  try {
    const templates = listTemplates(templateDir);

    if (templates.length === 0) {
      log.warn(`No templates found in ${templateDir}`);
      log.info('Create template directories under workspace-template/ with the 6 required files.');
      return;
    }

    log.blank();

    // Table header
    const header = [
      padRight('Template', 20),
      padRight('Files', 8),
      padRight('Status', 12),
    ].join(' ');

    console.log(chalk.bold.white(header));
    console.log(chalk.gray('\u2500'.repeat(header.length)));

    for (const t of templates) {
      const statusText = t.complete ? 'Complete' : 'Incomplete';
      const statusColor = t.complete ? 'green' : 'yellow';

      console.log(
        [
          padRight(t.name, 20),
          padRight(`${t.files}/6`, 8),
          chalk[statusColor](padRight(statusText, 12)),
        ].join(' ')
      );
    }

    log.blank();
    log.info(`${templates.length} template(s) found in ${templateDir}`);

    logAudit('workspace-list-templates', null, `Listed ${templates.length} templates`, 'success');
  } catch (err) {
    log.error(`Failed to list templates: ${err.message}`);
    logAudit('workspace-list-templates', null, `Failed: ${err.message}`, 'failure');
    process.exitCode = 1;
  }
}

/**
 * Sync workspace files to a customer VM using the Safe Sync Protocol.
 */
async function runSync(customer, options) {
  const workspacePath = path.resolve(options.workspace || '.');

  log.header('Workspace Sync');
  log.info(`Customer: ${chalk.cyan(customer)}`);
  log.info(`Workspace: ${workspacePath}`);
  if (options.dryRun) {
    log.info(chalk.yellow('Mode: dry run (no changes will be pushed)'));
  }
  log.blank();

  try {
    await syncWorkspace(customer, workspacePath, { dryRun: options.dryRun });
  } catch (err) {
    log.error(err.message);
    logAudit('workspace-sync', customer, `Failed: ${err.message}`, 'failure');
    process.exitCode = 1;
  }
}

/**
 * Pad a string to the right.
 */
function padRight(str, len) {
  return String(str).padEnd(len);
}
