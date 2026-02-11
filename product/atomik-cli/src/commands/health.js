/**
 * health.js — Health check for customer VMs
 *
 * Checks each customer's VM status:
 *   1. HTTP GET to the OpenClaw gateway health endpoint
 *   2. SSH in and check: disk, memory, service status, OpenClaw version
 *
 * Results displayed as a formatted table with color-coded status.
 * Connection failures are handled gracefully (red status, no crash).
 */

import chalk from 'chalk';
import { listCustomers, getCustomer } from '../lib/config.js';
import { connect, exec, disconnect } from '../lib/ssh.js';
import { log } from '../utils/logger.js';
import { logAudit } from '../utils/audit.js';

/** HTTP request timeout in milliseconds */
const HTTP_TIMEOUT = 5_000;

/**
 * Register the `atomik health` command with Commander.
 * @param {import('commander').Command} program
 */
export function registerHealthCommand(program) {
  program
    .command('health')
    .argument('[customer]', 'Customer name to check')
    .option('-a, --all', 'Check all customers')
    .description('Check health of customer VMs (gateway, disk, memory, service)')
    .action(async (customer, options) => {
      await runHealth(customer, options);
    });
}

/**
 * Execute the health check logic.
 */
async function runHealth(customerName, options) {
  log.header('Atomik Health Check');

  // Determine which customers to check
  let names = [];

  if (options.all) {
    names = listCustomers();
  } else if (customerName) {
    names = [customerName];
  } else {
    // Default: check all customers
    names = listCustomers();
  }

  if (names.length === 0) {
    log.warn('No customers configured.');
    log.info('Add customer JSON files to ~/.atomik/customers/ to get started.');
    log.info('Example: ~/.atomik/customers/phase0.json');
    log.blank();
    log.info('Customer JSON should include at minimum:');
    log.info('  { "name": "phase0", "deployment": { "ip": "100.73.250.103",');
    log.info('    "sshKeyPath": "~/.ssh/id_ed25519" } }');
    return;
  }

  const results = [];

  for (const name of names) {
    const customer = getCustomer(name);
    if (!customer) {
      results.push({
        name,
        ip: 'N/A',
        gateway: 'NOT FOUND',
        disk: 'N/A',
        memory: 'N/A',
        version: 'N/A',
        service: 'N/A',
        healthy: false,
      });
      continue;
    }

    const ip = customer.deployment?.ip || 'N/A';
    const sshUser = customer.deployment?.sshUser || 'gary';
    const sshKeyPath = customer.deployment?.sshKeyPath?.replace('~', process.env.HOME) || null;

    log.info(`Checking ${name} (${ip})...`);

    const result = {
      name,
      ip,
      gateway: 'UNKNOWN',
      disk: 'N/A',
      memory: 'N/A',
      version: 'N/A',
      service: 'N/A',
      healthy: true,
    };

    // Step 1: HTTP health check
    try {
      const gatewayOk = await checkGatewayHttp(ip);
      result.gateway = gatewayOk ? 'UP' : 'DOWN';
      if (!gatewayOk) result.healthy = false;
    } catch {
      result.gateway = 'DOWN';
      result.healthy = false;
    }

    // Step 2: SSH checks
    if (sshKeyPath) {
      let conn = null;
      try {
        conn = await connect(ip, sshUser, sshKeyPath, { timeout: 10_000 });

        // Disk usage
        const diskResult = await exec(conn, 'df -h / | tail -1');
        if (diskResult.code === 0) {
          const parts = diskResult.stdout.split(/\s+/);
          result.disk = parts[4] || 'N/A'; // Use% column
        }

        // Memory
        const memResult = await exec(conn, 'free -m | grep Mem');
        if (memResult.code === 0) {
          const parts = memResult.stdout.split(/\s+/);
          const total = parts[1] || '?';
          const used = parts[2] || '?';
          result.memory = `${used}/${total}MB`;
        }

        // Service status
        const svcResult = await exec(conn, 'systemctl --user is-active openclaw-gateway');
        result.service = svcResult.stdout || 'unknown';
        if (result.service !== 'active') result.healthy = false;

        // OpenClaw version
        const verResult = await exec(conn, 'openclaw --version 2>/dev/null || echo "not found"');
        result.version = verResult.stdout || 'unknown';
      } catch (err) {
        log.debug(`SSH check failed for ${name}: ${err.message}`);
        result.service = 'SSH FAILED';
        result.healthy = false;
      } finally {
        disconnect(conn);
      }
    } else {
      result.service = 'NO KEY';
      result.healthy = false;
    }

    results.push(result);
  }

  // Display results table
  log.blank();
  printResultsTable(results);

  // Audit logging
  const healthyCount = results.filter((r) => r.healthy).length;
  const totalCount = results.length;
  logAudit(
    'health-check',
    null,
    `Checked ${totalCount} customer(s): ${healthyCount} healthy, ${totalCount - healthyCount} issues`,
    healthyCount === totalCount ? 'success' : 'warning'
  );
}

/**
 * Check the gateway HTTP health endpoint.
 * @param {string} ip - Customer VM IP address
 * @returns {Promise<boolean>} true if gateway responds with 2xx
 */
async function checkGatewayHttp(ip) {
  const url = `http://${ip}:18789/health`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), HTTP_TIMEOUT);

    const response = await fetch(url, {
      signal: controller.signal,
      method: 'GET',
    });

    clearTimeout(timeoutId);
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Print a formatted results table with color-coded status.
 * @param {Array} results - Health check results
 */
function printResultsTable(results) {
  // Table header
  const header = [
    padRight('Customer', 16),
    padRight('IP', 18),
    padRight('Gateway', 9),
    padRight('Service', 12),
    padRight('Disk', 8),
    padRight('Memory', 14),
    padRight('Version', 20),
  ].join(' ');

  console.log(chalk.bold.white(header));
  console.log(chalk.gray('\u2500'.repeat(header.length)));

  for (const r of results) {
    const gatewayColor = r.gateway === 'UP' ? 'green' : 'red';
    const serviceColor = r.service === 'active' ? 'green' : 'red';
    const diskColor = getDiskColor(r.disk);

    const row = [
      padRight(r.name, 16),
      padRight(r.ip, 18),
      padRight(r.gateway, 9, gatewayColor),
      padRight(r.service, 12, serviceColor),
      padRight(r.disk, 8, diskColor),
      padRight(r.memory, 14),
      padRight(r.version, 20),
    ].join(' ');

    console.log(row);
  }

  log.blank();

  // Summary
  const healthy = results.filter((r) => r.healthy).length;
  const total = results.length;
  if (healthy === total) {
    log.success(`All ${total} customer(s) healthy`);
  } else {
    log.warn(`${healthy}/${total} customer(s) healthy`);
  }
}

/**
 * Pad a string to the right and optionally colorize it.
 */
function padRight(str, len, color) {
  const padded = String(str).padEnd(len);
  if (color) {
    return chalk[color](padded);
  }
  return padded;
}

/**
 * Determine disk usage color based on percentage.
 */
function getDiskColor(diskStr) {
  const pct = parseInt(diskStr, 10);
  if (isNaN(pct)) return 'white';
  if (pct >= 90) return 'red';
  if (pct >= 75) return 'yellow';
  return 'green';
}
