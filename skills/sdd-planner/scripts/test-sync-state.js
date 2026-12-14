#!/usr/bin/env node
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { scaffold } = require('./scaffold');
const { reconcile } = require('./sync-state');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sdd-sync-'));
try {
  const dir = scaffold('sync-test', 'feature', root);
  fs.writeFileSync(path.join(dir, 'tasks.md'), `### Wave 1\n- [x] Task 1.1: Done\n- [ ] Task 1.2: Next\n  - **Depends on:** Task 1.1\n`);
  const dry = reconcile(dir, false, root);
  assert.strictEqual(dry.phase, 'executing');
  assert.strictEqual(dry.currentWave, 2);
  assert.strictEqual(dry.written, false);
  assert.strictEqual(reconcile(dir, true, root).written, true);
  assert(fs.readFileSync(path.join(dir, 'state.lock.yaml'), 'utf8').includes('phase: "executing"'));
  fs.writeFileSync(path.join(dir, 'tasks.md'), fs.readFileSync(path.join(dir, 'tasks.md'), 'utf8').replace('- [ ] Task 1.2', '- [x] Task 1.2'));
  assert.strictEqual(reconcile(dir, true, root).phase, 'completed');
  console.log('All sync-state tests passed successfully.');
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
