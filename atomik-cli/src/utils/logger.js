/**
 * logger.js — Colored console logger for Atomik CLI
 *
 * Provides leveled logging with chalk colors and optional timestamps.
 * Levels: info (blue), success (green), warn (yellow), error (red), debug (gray).
 */

import chalk from 'chalk';

/**
 * Format a timestamp string for log output.
 * @returns {string} ISO timestamp in brackets
 */
function timestamp() {
  return chalk.gray(`[${new Date().toISOString()}]`);
}

/**
 * Create a logger instance.
 * @param {Object} options
 * @param {boolean} [options.showTimestamp=false] - Whether to prefix messages with timestamps
 * @returns {Object} Logger with info, success, warn, error, debug methods
 */
export function createLogger(options = {}) {
  const showTimestamp = options.showTimestamp || false;

  function prefix() {
    return showTimestamp ? `${timestamp()} ` : '';
  }

  return {
    info(message) {
      console.log(`${prefix()}${chalk.blue('i')} ${message}`);
    },

    success(message) {
      console.log(`${prefix()}${chalk.green('\u2714')} ${message}`);
    },

    warn(message) {
      console.log(`${prefix()}${chalk.yellow('\u26A0')} ${chalk.yellow(message)}`);
    },

    error(message) {
      console.error(`${prefix()}${chalk.red('\u2716')} ${chalk.red(message)}`);
    },

    debug(message) {
      if (process.env.ATOMIK_DEBUG) {
        console.log(`${prefix()}${chalk.gray('DEBUG:')} ${chalk.gray(message)}`);
      }
    },

    /** Print a blank line for visual separation */
    blank() {
      console.log('');
    },

    /** Print a styled header */
    header(message) {
      console.log(`\n${chalk.bold.white(message)}`);
      console.log(chalk.gray('\u2500'.repeat(message.length)));
    },

    /** Print a key-value pair */
    field(key, value, color = 'white') {
      console.log(`  ${chalk.gray(key + ':')} ${chalk[color](value)}`);
    },
  };
}

/** Default logger instance (no timestamps) */
export const log = createLogger();
