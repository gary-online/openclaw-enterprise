/**
 * prompts.js — Interactive customer info collection
 *
 * Prompts the operator for customer details, validates input,
 * and builds the configuration object for the deployment pipeline.
 */

import { ask, confirm, select, closePrompts } from '../../utils/prompt.js';
import { listCustomers, getTemplatePath } from '../config.js';
import { log } from '../../utils/logger.js';

/** Valid customer name pattern */
const NAME_PATTERN = /^[a-z0-9-]+$/;

/** Basic email pattern */
const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

/**
 * Collect deployment configuration interactively.
 *
 * @param {Object} [presets] - Pre-filled values from CLI args
 * @param {string} [presets.customerName] - Customer name from argv
 * @param {string} [presets.template] - Template from --template flag
 * @returns {Promise<Object>} Deployment configuration
 */
export async function collectDeployConfig(presets = {}) {
  const existingCustomers = listCustomers();

  // Customer name
  const name = presets.customerName || await ask('Customer identifier (lowercase, hyphens ok)', {
    validate: (val) => {
      if (!val) return 'Required';
      if (!NAME_PATTERN.test(val)) return 'Must be lowercase alphanumeric with hyphens only';
      if (existingCustomers.includes(val)) return `Customer '${val}' already exists`;
      return null;
    },
  });

  // Validate pre-filled name too
  if (presets.customerName) {
    if (!NAME_PATTERN.test(name)) {
      throw new Error('Customer name must be lowercase alphanumeric with hyphens only');
    }
    if (existingCustomers.includes(name)) {
      throw new Error(`Customer '${name}' already exists`);
    }
  }

  // Display name
  const displayName = await ask('Company display name', {
    default: name.charAt(0).toUpperCase() + name.slice(1).replace(/-/g, ' '),
    validate: (val) => val ? null : 'Required',
  });

  // Contact info
  const contactName = await ask('Primary contact name', {
    validate: (val) => val ? null : 'Required',
  });

  const contactEmail = await ask('Contact email', {
    validate: (val) => {
      if (!val) return 'Required';
      if (!EMAIL_PATTERN.test(val)) return 'Invalid email address';
      return null;
    },
  });

  const contactRole = await ask('Contact role/title', { default: '' });

  // Template selection
  const template = presets.template || await select('Workspace template', [
    { label: 'sales-rep', value: 'sales-rep' },
    { label: 'default', value: 'default' },
  ], 'sales-rep');

  // Validate template exists
  const templatePath = getTemplatePath(template);
  if (!templatePath) {
    throw new Error(`Template '${template}' not found`);
  }

  // Provider / region / size
  const provider = await select('Cloud provider', [
    { label: 'DigitalOcean', value: 'digitalocean' },
    { label: 'AWS (not yet supported)', value: 'aws' },
  ], 'digitalocean');

  if (provider === 'aws') {
    throw new Error('AWS deployment is not yet implemented. Use DigitalOcean.');
  }

  const region = await ask('Region', { default: 'nyc3' });
  const size = await ask('Droplet size', { default: 's-2vcpu-4gb' });

  const config = {
    name,
    displayName,
    contactName,
    contactEmail,
    contactRole,
    template,
    templatePath,
    provider,
    region,
    size,
  };

  // Confirmation
  log.blank();
  log.header('Deployment Summary');
  log.field('Customer', `${displayName} (${name})`);
  log.field('Contact', `${contactName} <${contactEmail}>`);
  log.field('Template', template);
  log.field('Provider', provider);
  log.field('Region', region);
  log.field('Size', size);
  log.blank();

  const proceed = await confirm('Proceed with deployment?');

  // Close readline so the process can exit after the pipeline runs
  closePrompts();

  if (!proceed) {
    throw new Error('Deployment cancelled by operator');
  }

  return config;
}
