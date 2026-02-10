/**
 * config.js — Customer registry and configuration manager
 *
 * Manages the ~/.atomik/ directory structure:
 *   ~/.atomik/config.json       — Global CLI configuration
 *   ~/.atomik/customers/<name>.json — Per-customer configuration
 *   ~/.atomik/audit.log         — Audit trail (see audit.js)
 *
 * All paths use os.homedir() for cross-platform compatibility.
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

/**
 * Get the base Atomik directory path.
 * @returns {string} Absolute path to ~/.atomik/
 */
export function getAtomikDir() {
  return path.join(os.homedir(), '.atomik');
}

/**
 * Get the customers directory path.
 * @returns {string} Absolute path to ~/.atomik/customers/
 */
export function getCustomersDir() {
  return path.join(getAtomikDir(), 'customers');
}

/**
 * Read the global config file.
 * @returns {Object|null} Parsed config object, or null if not found
 */
export function getConfig() {
  const configPath = path.join(getAtomikDir(), 'config.json');
  try {
    const raw = fs.readFileSync(configPath, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') {
      return null;
    }
    throw new Error(`Failed to read config: ${err.message}`);
  }
}

/**
 * Write the global config file.
 * @param {Object} data - Configuration object to persist
 */
export function saveConfig(data) {
  const configPath = path.join(getAtomikDir(), 'config.json');
  try {
    fs.writeFileSync(configPath, JSON.stringify(data, null, 2) + '\n', {
      encoding: 'utf-8',
      mode: 0o600,
    });
  } catch (err) {
    throw new Error(`Failed to save config: ${err.message}`);
  }
}

/**
 * Read a customer configuration file.
 * @param {string} name - Customer identifier (lowercase, no spaces)
 * @returns {Object|null} Parsed customer object, or null if not found
 */
export function getCustomer(name) {
  const customerPath = path.join(getCustomersDir(), `${name}.json`);
  try {
    const raw = fs.readFileSync(customerPath, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') {
      return null;
    }
    throw new Error(`Failed to read customer '${name}': ${err.message}`);
  }
}

/**
 * Write a customer configuration file.
 * Automatically sets schemaVersion if not present.
 * @param {string} name - Customer identifier
 * @param {Object} data - Customer configuration object
 */
export function saveCustomer(name, data) {
  const customersDir = getCustomersDir();

  // Ensure the customers directory exists
  if (!fs.existsSync(customersDir)) {
    fs.mkdirSync(customersDir, { recursive: true, mode: 0o700 });
  }

  // Ensure schemaVersion is set
  if (!data.schemaVersion) {
    data.schemaVersion = 1;
  }

  const customerPath = path.join(customersDir, `${name}.json`);
  try {
    fs.writeFileSync(customerPath, JSON.stringify(data, null, 2) + '\n', {
      encoding: 'utf-8',
      mode: 0o600,
    });
  } catch (err) {
    throw new Error(`Failed to save customer '${name}': ${err.message}`);
  }
}

/**
 * List all customer names from the customers directory.
 * @returns {string[]} Array of customer names (without .json extension)
 */
export function listCustomers() {
  const customersDir = getCustomersDir();
  try {
    if (!fs.existsSync(customersDir)) {
      return [];
    }
    return fs
      .readdirSync(customersDir)
      .filter((f) => f.endsWith('.json'))
      .map((f) => f.replace('.json', ''));
  } catch (err) {
    throw new Error(`Failed to list customers: ${err.message}`);
  }
}

/**
 * Resolve the path to a workspace template directory.
 * Looks for templates relative to the CLI project root, then falls back
 * to the workspace-template/ directory in the monorepo root.
 * @param {string} template - Template name (e.g., "sales-rep", "default")
 * @returns {string|null} Absolute path to template directory, or null if not found
 */
export function getTemplatePath(template) {
  // Try monorepo workspace-template/ directory first
  // Navigate up from atomik-cli/src/lib/ to the project root
  const cliRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
  const monorepoRoot = path.resolve(cliRoot, '..');

  const candidates = [
    path.join(monorepoRoot, 'workspace-template', template),
    path.join(cliRoot, 'templates', template),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
      return candidate;
    }
  }

  return null;
}
