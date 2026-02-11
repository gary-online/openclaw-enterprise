/**
 * lint.test.js — Tests for the workspace lint engine
 *
 * Uses Node.js built-in test runner (node:test).
 * Run with: node --test test/lint.test.js
 *
 * Creates temporary workspace directories to test lint rules
 * against valid and invalid configurations.
 */

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { lintWorkspace } from '../src/lib/workspace/lint.js';

/**
 * Helper: create a temporary directory for test workspaces.
 */
function createTempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

/**
 * Helper: remove a directory recursively.
 */
function cleanupDir(dirPath) {
  if (fs.existsSync(dirPath)) {
    fs.rmSync(dirPath, { recursive: true, force: true });
  }
}

/**
 * Helper: write a file in a directory.
 */
function writeFile(dir, name, content) {
  fs.writeFileSync(path.join(dir, name), content, 'utf-8');
}

describe('lintWorkspace', () => {
  describe('with a complete valid workspace', () => {
    let tempDir;

    before(() => {
      tempDir = createTempDir('atomik-lint-valid-');

      writeFile(tempDir, 'README.md', '# Welcome\nYour AI sales assistant is ready.');

      writeFile(
        tempDir,
        'AGENTS.md',
        '# Agent Modes\n\n## Inbox Triage mode\n\n*Trigger:* Email webhook\n\nCategorize incoming emails.'
      );

      writeFile(
        tempDir,
        'SOUL.md',
        '# Soul\n\n- Tone: Direct, results-oriented\n- Verbosity: Concise\n- Proactivity: High'
      );

      writeFile(
        tempDir,
        'IDENTITY.md',
        '# Identity\n\nRole: Sales operations assistant\n\n## Authority Levels\n- Autonomous: Email categorization\n- Draft: Follow-up emails\n- Escalate: Sending to prospects'
      );

      writeFile(
        tempDir,
        'TOOLS.md',
        '# Tools\n\n## Email\nGmail plugin — read inbox, draft replies\n\n## Slack\nReceive commands\n\n## CRM\nHubSpot integration\n\n## Calendar\nGoogle Calendar'
      );

      writeFile(
        tempDir,
        'USER.md',
        '# User Profile\n\nTimezone: America/New_York\nWorking hours: 8am-6pm ET\nQuota: $2M annual'
      );
    });

    after(() => {
      cleanupDir(tempDir);
    });

    it('should pass all 7 rules', () => {
      const results = lintWorkspace(tempDir);
      assert.equal(results.length, 7, 'Should have 7 rules');

      const allPassed = results.every((r) => r.passed);
      assert.ok(allPassed, `Expected all rules to pass, but failed: ${results.filter((r) => !r.passed).map((r) => r.rule).join(', ')}`);
    });
  });

  describe('with an empty directory', () => {
    let tempDir;

    before(() => {
      tempDir = createTempDir('atomik-lint-empty-');
    });

    after(() => {
      cleanupDir(tempDir);
    });

    it('should fail the required-files rule', () => {
      const results = lintWorkspace(tempDir);
      const requiredFiles = results.find((r) => r.rule === 'required-files');
      assert.ok(requiredFiles, 'Should have required-files rule');
      assert.equal(requiredFiles.passed, false, 'Should fail with no files');
    });

    it('should have all 7 rules reported', () => {
      const results = lintWorkspace(tempDir);
      assert.equal(results.length, 7);
    });
  });

  describe('with placeholder tokens remaining', () => {
    let tempDir;

    before(() => {
      tempDir = createTempDir('atomik-lint-placeholder-');

      writeFile(tempDir, 'README.md', '# Welcome');
      writeFile(tempDir, 'AGENTS.md', '## Triage mode\n\nTrigger: webhook');
      writeFile(tempDir, 'SOUL.md', 'Tone: Direct\nVerbosity: Low\nProactivity: High');
      writeFile(tempDir, 'IDENTITY.md', 'Role: [YOUR_ROLE]\nAutonomous: yes\nDraft: yes\nEscalate: yes');
      writeFile(tempDir, 'TOOLS.md', 'Email integration\nSlack integration');
      writeFile(tempDir, 'USER.md', 'Timezone: [YOUR_TIMEZONE]\nWorking hours: 9-5');
    });

    after(() => {
      cleanupDir(tempDir);
    });

    it('should fail the no-placeholders rule', () => {
      const results = lintWorkspace(tempDir);
      const noPlaceholders = results.find((r) => r.rule === 'no-placeholders');
      assert.ok(noPlaceholders, 'Should have no-placeholders rule');
      assert.equal(noPlaceholders.passed, false, 'Should fail with placeholder tokens');
      assert.ok(noPlaceholders.message.includes('[YOUR_ROLE]') || noPlaceholders.message.includes('placeholder'), 'Message should mention the placeholder');
    });
  });

  describe('with SOUL.md missing required fields', () => {
    let tempDir;

    before(() => {
      tempDir = createTempDir('atomik-lint-soul-');

      writeFile(tempDir, 'README.md', '# Welcome');
      writeFile(tempDir, 'AGENTS.md', '## Triage mode\nTrigger: webhook');
      writeFile(tempDir, 'SOUL.md', 'Tone: Direct\n# just tone, missing verbosity and proactivity');
      writeFile(tempDir, 'IDENTITY.md', 'Autonomous: yes');
      writeFile(tempDir, 'TOOLS.md', 'Email integration');
      writeFile(tempDir, 'USER.md', 'Timezone: EST\nWorking hours: 9-5');
    });

    after(() => {
      cleanupDir(tempDir);
    });

    it('should fail the soul-fields rule', () => {
      const results = lintWorkspace(tempDir);
      const soulFields = results.find((r) => r.rule === 'soul-fields');
      assert.ok(soulFields, 'Should have soul-fields rule');
      assert.equal(soulFields.passed, false, 'Should fail without all three fields');
      assert.ok(soulFields.message.includes('verbosity'), 'Should mention missing verbosity');
    });
  });

  describe('with a nonexistent directory', () => {
    it('should throw an error', () => {
      assert.throws(
        () => lintWorkspace('/nonexistent/path/that/does/not/exist'),
        /not found/i
      );
    });
  });
});
