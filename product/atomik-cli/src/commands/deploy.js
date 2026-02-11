/**
 * deploy.js — `atomik deploy` command
 *
 * Provisions a customer VM, installs and configures OpenClaw,
 * deploys a workspace template, and generates access instructions.
 *
 * Usage:
 *   atomik deploy [customer]              Interactive deployment
 *   atomik deploy testcustomer --dry-run  Show plan without executing
 *   atomik deploy --template sales-rep    Pre-select template
 */

import { log } from '../utils/logger.js';
import { logAudit } from '../utils/audit.js';
import { getConfig } from '../lib/config.js';
import { collectDeployConfig } from '../lib/deploy/prompts.js';
import { runDeployPipeline } from '../lib/deploy/index.js';

/**
 * Register the `atomik deploy` command with Commander.
 * @param {import('commander').Command} program
 */
export function registerDeployCommand(program) {
  program
    .command('deploy')
    .argument('[customer]', 'Customer identifier (lowercase, hyphens ok)')
    .option('-t, --template <name>', 'Workspace template to use')
    .option('--dry-run', 'Show deployment plan without executing')
    .description('Deploy a new customer VM with OpenClaw')
    .action(async (customer, options) => {
      await runDeploy(customer, options);
    });
}

/**
 * Execute the deploy command logic.
 */
async function runDeploy(customerName, options) {
  log.header('Atomik Bot — Customer Deployment');

  // Check init
  const config = getConfig();
  if (!config) {
    log.error('Atomik CLI is not initialized.');
    log.info('Run `atomik init` first to create ~/.atomik/');
    process.exitCode = 1;
    return;
  }

  try {
    // Collect configuration interactively (or from args)
    const deployConfig = await collectDeployConfig({
      customerName: customerName || undefined,
      template: options.template || undefined,
    });

    // Run the pipeline
    await runDeployPipeline(deployConfig, {
      dryRun: options.dryRun || false,
    });
  } catch (err) {
    if (err.message === 'Deployment cancelled by operator') {
      log.warn('Deployment cancelled.');
      logAudit('deploy:cancelled', customerName || 'unknown', 'Cancelled by operator', 'warning');
    } else {
      log.error(err.message);
      process.exitCode = 1;
    }
  }
}
