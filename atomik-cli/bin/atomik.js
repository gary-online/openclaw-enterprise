#!/usr/bin/env node

/**
 * atomik-cli — Atomik Bot admin CLI
 *
 * Entry point that registers all commands using Commander.
 * Run `atomik --help` for usage information.
 *
 * NOTE: This file must be executable (chmod +x bin/atomik.js).
 */

import { Command } from 'commander';
import { registerInitCommand } from '../src/commands/init.js';
import { registerHealthCommand } from '../src/commands/health.js';
import { registerWorkspaceCommand } from '../src/commands/workspace.js';
import { registerDeployCommand } from '../src/commands/deploy.js';

const program = new Command();

program
  .name('atomik')
  .description('Atomik Bot admin CLI — deploy, manage, and monitor customer VMs')
  .version('0.1.0');

// Register commands
registerInitCommand(program);
registerHealthCommand(program);
registerWorkspaceCommand(program);
registerDeployCommand(program);

program.parse(process.argv);
