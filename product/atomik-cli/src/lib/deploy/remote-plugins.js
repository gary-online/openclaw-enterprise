/**
 * remote-plugins.js — OpenClaw plugin enablement on remote VM
 *
 * Enables specified plugins via `openclaw config set` and restarts
 * the gateway to pick up changes.
 */

import { exec } from '../ssh.js';

/** Plugins required for all design partner deployments */
const DEFAULT_PLUGINS = ['memory-core', 'slack'];

/**
 * Enable plugins and start the gateway on a remote VM.
 *
 * @param {import('ssh2').Client} conn - SSH connection (as root)
 * @param {Object} [opts]
 * @param {string[]} [opts.plugins] - Plugin IDs to enable (default: memory-core, slack)
 * @returns {Promise<void>}
 */
export async function remotePluginSetup(conn, opts = {}) {
  const plugins = opts.plugins || DEFAULT_PLUGINS;
  const openclawUser = 'openclaw';

  // Enable each plugin
  for (const pluginId of plugins) {
    const cmd = `su - ${openclawUser} -c "openclaw config set plugins.entries.${pluginId}.enabled true"`;
    const result = await exec(conn, cmd);
    if (result.code !== 0) {
      throw new Error(`Failed to enable plugin '${pluginId}': ${result.stderr}`);
    }
  }

  // Start the gateway (service was enabled but not started in the service step)
  const uid = await exec(conn, `id -u ${openclawUser}`);
  const startCmd = `su - ${openclawUser} -c "XDG_RUNTIME_DIR=/run/user/${uid.stdout.trim()} systemctl --user start openclaw-gateway"`;
  const startResult = await exec(conn, startCmd);
  if (startResult.code !== 0) {
    throw new Error(`Failed to start openclaw-gateway: ${startResult.stderr}`);
  }
}
