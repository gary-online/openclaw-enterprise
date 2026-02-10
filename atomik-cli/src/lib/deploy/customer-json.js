/**
 * customer-json.js — Build customer JSON record (schema v1)
 *
 * Constructs the full customer JSON object that gets saved to
 * ~/.atomik/customers/<name>.json. Schema matches the wrapper
 * architecture plan.
 */

/**
 * Build a customer JSON record from deployment data.
 *
 * @param {Object} opts
 * @param {string} opts.name - Customer identifier (lowercase)
 * @param {string} opts.displayName - Human-readable company name
 * @param {string} opts.contactName - Primary contact full name
 * @param {string} opts.contactEmail - Primary contact email
 * @param {string} opts.contactRole - Contact's role/title
 * @param {string} opts.ip - VM public IP address
 * @param {string} opts.dropletId - Cloud provider VM ID
 * @param {string} opts.provider - Cloud provider ("digitalocean")
 * @param {string} opts.region - Provider region slug
 * @param {string} opts.size - Provider size slug
 * @param {string} opts.sshKeyPath - Local path to private key
 * @param {string} opts.sshKeyFingerprint - Key fingerprint
 * @param {string} opts.openclawVersion - Installed OpenClaw version
 * @param {string} opts.template - Workspace template name
 * @param {string[]} opts.plugins - Enabled plugin IDs
 * @param {string} [opts.status='active'] - Deployment status
 * @returns {Object} Customer JSON record
 */
export function buildCustomerRecord(opts) {
  const now = new Date().toISOString();

  return {
    schemaVersion: 1,
    name: opts.name,
    displayName: opts.displayName,
    status: opts.status || 'active',

    contact: {
      name: opts.contactName,
      email: opts.contactEmail,
      role: opts.contactRole || '',
    },

    deployment: {
      provider: opts.provider,
      region: opts.region,
      size: opts.size,
      dropletId: opts.dropletId,
      ip: opts.ip,
      sshUser: 'atomik-admin',
      sshKeyPath: opts.sshKeyPath,
      sshKeyFingerprint: opts.sshKeyFingerprint,
      openclawVersion: opts.openclawVersion,
      deployedAt: now,
    },

    workspace: {
      template: opts.template,
      customizedAt: now,
    },

    integrations: {
      slack: { configured: false },
      email: { configured: false },
    },

    plugins: opts.plugins,

    billing: {
      plan: 'pilot',
      pilotStartDate: now.split('T')[0],
      pilotEndDate: pilotEndDate(),
      monthlyRate: 0,
      notes: 'Free 8-week pilot period',
    },

    dataRetention: {
      policy: '90-days',
      lastReviewed: now.split('T')[0],
    },

    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Calculate pilot end date (8 weeks from today).
 * @returns {string} ISO date string (YYYY-MM-DD)
 */
function pilotEndDate() {
  const date = new Date();
  date.setDate(date.getDate() + 56); // 8 weeks
  return date.toISOString().split('T')[0];
}
