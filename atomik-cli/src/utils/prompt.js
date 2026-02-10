/**
 * prompt.js — Readline-based interactive prompts for Atomik CLI
 *
 * Thin wrapper around Node.js readline for asking questions,
 * confirming actions, and selecting from lists.
 * No external dependencies (no inquirer).
 *
 * Uses a shared readline interface with line buffering to work
 * correctly with both TTY and piped stdin.
 */

import readline from 'node:readline';

/** Shared interface — lazily created */
let sharedRl = null;

/** Buffered lines from stdin (for piped input) */
const lineBuffer = [];

/** Pending resolve callbacks waiting for a line */
const pending = [];

/** Whether stdin has been closed */
let stdinClosed = false;

function getInterface() {
  if (!sharedRl) {
    sharedRl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    // Buffer all lines for piped input
    sharedRl.on('line', (line) => {
      if (pending.length > 0) {
        const resolve = pending.shift();
        resolve(line);
      } else {
        lineBuffer.push(line);
      }
    });

    sharedRl.on('close', () => {
      stdinClosed = true;
      // Resolve any pending with empty string (will use defaults)
      while (pending.length > 0) {
        const resolve = pending.shift();
        resolve('');
      }
    });
  }
  return sharedRl;
}

/**
 * Get the next line from stdin (buffered or wait for it).
 * @returns {Promise<string>}
 */
function nextLine() {
  if (lineBuffer.length > 0) {
    return Promise.resolve(lineBuffer.shift());
  }
  if (stdinClosed) {
    return Promise.resolve('');
  }
  return new Promise((resolve) => {
    pending.push(resolve);
  });
}

/**
 * Close the shared readline interface.
 * Call this after all prompts are done to let the process exit.
 */
export function closePrompts() {
  if (sharedRl) {
    sharedRl.close();
    sharedRl = null;
  }
}

/**
 * Ask a free-text question.
 *
 * @param {string} question - The prompt text (": " is appended)
 * @param {Object} [options]
 * @param {string} [options.default] - Default value shown in brackets
 * @param {function} [options.validate] - Returns error string or null/undefined
 * @returns {Promise<string>} The user's answer
 */
export async function ask(question, options = {}) {
  const rl = getInterface();
  const defaultSuffix = options.default ? ` [${options.default}]` : '';

  // For TTY, use rl.question for proper prompt display
  // For piped input, write prompt to stdout and read from buffer
  if (process.stdin.isTTY) {
    return new Promise((resolve) => {
      function prompt() {
        rl.question(`${question}${defaultSuffix}: `, (answer) => {
          const value = answer.trim() || options.default || '';
          if (options.validate) {
            const error = options.validate(value);
            if (error) {
              console.log(`  Error: ${error}`);
              prompt();
              return;
            }
          }
          resolve(value);
        });
      }
      prompt();
    });
  }

  // Piped input path
  process.stdout.write(`${question}${defaultSuffix}: `);
  const answer = await nextLine();
  const value = answer.trim() || options.default || '';

  if (options.validate) {
    const error = options.validate(value);
    if (error) {
      console.log(`  Error: ${error}`);
      return ask(question, options);
    }
  }

  return value;
}

/**
 * Ask a yes/no confirmation question.
 *
 * @param {string} question - The prompt text
 * @param {boolean} [defaultYes=true] - Whether yes is the default
 * @returns {Promise<boolean>}
 */
export async function confirm(question, defaultYes = true) {
  const rl = getInterface();
  const hint = defaultYes ? '[Y/n]' : '[y/N]';

  if (process.stdin.isTTY) {
    return new Promise((resolve) => {
      rl.question(`${question} ${hint}: `, (answer) => {
        const val = answer.trim().toLowerCase();
        resolve(val === '' ? defaultYes : (val === 'y' || val === 'yes'));
      });
    });
  }

  process.stdout.write(`${question} ${hint}: `);
  const answer = await nextLine();
  const val = answer.trim().toLowerCase();
  return val === '' ? defaultYes : (val === 'y' || val === 'yes');
}

/**
 * Ask the user to select from a numbered list.
 *
 * @param {string} question - The prompt text
 * @param {Array<{label: string, value: string}>} choices - Available options
 * @param {string} [defaultValue] - Default value (matched against choice.value)
 * @returns {Promise<string>} The selected choice's value
 */
export async function select(question, choices, defaultValue) {
  const rl = getInterface();

  console.log(`\n${question}`);
  choices.forEach((choice, i) => {
    const isDefault = choice.value === defaultValue;
    const marker = isDefault ? ' (default)' : '';
    console.log(`  ${i + 1}) ${choice.label}${marker}`);
  });

  const defaultIndex = defaultValue
    ? choices.findIndex((c) => c.value === defaultValue) + 1
    : null;
  const defaultHint = defaultIndex ? ` [${defaultIndex}]` : '';

  if (process.stdin.isTTY) {
    return new Promise((resolve) => {
      function prompt() {
        rl.question(`Choice${defaultHint}: `, (answer) => {
          const val = answer.trim();
          if (val === '' && defaultValue) {
            resolve(defaultValue);
            return;
          }
          const num = parseInt(val, 10);
          if (num >= 1 && num <= choices.length) {
            resolve(choices[num - 1].value);
            return;
          }
          console.log(`  Please enter a number between 1 and ${choices.length}`);
          prompt();
        });
      }
      prompt();
    });
  }

  process.stdout.write(`Choice${defaultHint}: `);
  const answer = await nextLine();
  const val = answer.trim();
  if (val === '' && defaultValue) return defaultValue;
  const num = parseInt(val, 10);
  if (num >= 1 && num <= choices.length) return choices[num - 1].value;
  return defaultValue || choices[0].value;
}
