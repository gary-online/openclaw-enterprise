/**
 * templates.js — Workspace template listing
 *
 * Scans a directory for workspace template subdirectories and checks
 * whether each contains the 6 required workspace files.
 *
 * Used by `atomik workspace list-templates` to show available templates.
 */

import fs from 'node:fs';
import path from 'node:path';

/** The 6 required workspace files */
const REQUIRED_FILES = [
  'README.md',
  'AGENTS.md',
  'SOUL.md',
  'IDENTITY.md',
  'TOOLS.md',
  'USER.md',
];

/**
 * List all workspace templates in a directory.
 *
 * @param {string} templateDir - Absolute path to the directory containing template subdirectories
 * @returns {Array<{name: string, files: number, complete: boolean}>} Template info objects
 */
export function listTemplates(templateDir) {
  if (!fs.existsSync(templateDir)) {
    throw new Error(`Template directory not found: ${templateDir}`);
  }

  if (!fs.statSync(templateDir).isDirectory()) {
    throw new Error(`Not a directory: ${templateDir}`);
  }

  const entries = fs.readdirSync(templateDir, { withFileTypes: true });
  const templates = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;

    // Skip hidden directories
    if (entry.name.startsWith('.')) continue;

    const templatePath = path.join(templateDir, entry.name);
    const presentFiles = countRequiredFiles(templatePath);

    templates.push({
      name: entry.name,
      files: presentFiles,
      complete: presentFiles === REQUIRED_FILES.length,
    });
  }

  // Sort alphabetically
  templates.sort((a, b) => a.name.localeCompare(b.name));

  return templates;
}

/**
 * Count how many of the 6 required files are present in a directory.
 *
 * @param {string} dirPath - Absolute path to template directory
 * @returns {number} Count of required files present (0-6)
 */
function countRequiredFiles(dirPath) {
  let count = 0;
  for (const file of REQUIRED_FILES) {
    const filePath = path.join(dirPath, file);
    if (fs.existsSync(filePath)) {
      count++;
    }
  }
  return count;
}
