/**
 * access-instructions.js — Generate human-readable access text
 *
 * Produces a text block with SSH commands, next steps,
 * and monitoring info for the operator after deployment.
 */

/**
 * Generate access instructions for a deployed customer VM.
 *
 * @param {Object} opts
 * @param {string} opts.customerName - Customer identifier
 * @param {string} opts.displayName - Human-readable company name
 * @param {string} opts.ip - VM IP address
 * @param {string} opts.sshKeyPath - Path to private key
 * @param {string} opts.openclawVersion - Installed version
 * @param {string} opts.template - Workspace template used
 * @param {string[]} opts.plugins - Enabled plugins
 * @returns {string} Formatted access instructions text
 */
export function generateAccessInstructions(opts) {
  const {
    customerName,
    displayName,
    ip,
    sshKeyPath,
    openclawVersion,
    template,
    plugins,
  } = opts;

  return `==========================================
Atomik Bot — Deployment Complete
==========================================

Customer:  ${displayName} (${customerName})
Deployed:  ${new Date().toISOString()}
OpenClaw:  v${openclawVersion}
Template:  ${template}
Plugins:   ${plugins.join(', ')}

VM ACCESS
---------
IP Address:  ${ip}
SSH Command: ssh -i ${sshKeyPath} atomik-admin@${ip}

NEXT STEPS
----------
1. Configure credentials on the VM:
   ssh -i ${sshKeyPath} atomik-admin@${ip}
   sudo -u openclaw nano /home/openclaw/.openclaw/credentials/.env
   - Add Anthropic API key (required)
   - Add Brave Search key (optional)
   - Add Slack tokens (optional)

2. Restart the gateway after adding credentials:
   sudo systemctl restart openclaw-gateway

3. Verify the gateway is running:
   sudo systemctl status openclaw-gateway
   curl http://localhost:18789/health

4. Configure Slack integration:
   sudo -u openclaw openclaw channels add --channel slack \\
     --bot-token 'xoxb-...' --app-token 'xapp-...'
   sudo systemctl restart openclaw-gateway

MONITORING
----------
View logs:     sudo journalctl -u openclaw-gateway -f
Service status: sudo systemctl status openclaw-gateway
Disk usage:    df -h
Memory:        free -m

BILLING
-------
Pilot (Weeks 1-8):   FREE
After pilot:         $500/month

==========================================
`;
}
