#!/usr/bin/env node
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { scaffold } = require('./scaffold');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sdd-scaffold-'));
try {
  const dir = scaffold('add-export', 'feature', root);
  assert(fs.existsSync(path.join(dir, 'requirements.md')));
  assert(fs.existsSync(path.join(dir, 'design.md')));
  assert(fs.existsSync(path.join(dir, 'tasks.md')));
  assert(fs.existsSync(path.join(dir, 'state.lock.yaml')));
  const index = fs.readFileSync(path.join(root, 'specs', 'features.yaml'), 'utf8');
  assert(index.includes('add-export'));
  assert.throws(() => scaffold('add-export', 'feature', root), /already exists/);
  assert.throws(() => scaffold('Bad Slug', 'feature', root), /kebab-case/);
  const bug = scaffold('fix-issue', 'bugfix', root);
  assert(fs.existsSync(path.join(bug, 'bugfix.md')));
  assert(!fs.existsSync(path.join(bug, 'requirements.md')));
  console.log('All scaffold tests passed successfully.');
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
