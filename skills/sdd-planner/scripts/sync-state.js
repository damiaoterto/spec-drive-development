#!/usr/bin/env node
// Reconcile per-feature state and central index from tasks.md.
// Usage: node sync-state.js specs/<slug> [--write]
// Default is a dry-run report. --write applies only fields derivable from tasks.
const fs = require('fs');
const path = require('path');
const { parseTasks, computeWaves } = require('./compute-waves');

function yamlScalar(s) { return JSON.stringify(s); }
function setScalar(text, key, value) {
  const re = new RegExp(`^${key}:.*$`, 'm');
  if (re.test(text)) return text.replace(re, `${key}: ${value}`);
  return `${key}: ${value}\n${text}`;
}

function reconcile(specDir, write = false, projectRoot = process.cwd()) {
  const errors = [];
  const tasksPath = path.join(specDir, 'tasks.md');
  const statePath = path.join(specDir, 'state.lock.yaml');
  if (!fs.existsSync(tasksPath) || !fs.existsSync(statePath)) throw new Error('Both tasks.md and state.lock.yaml are required');
  const tasks = parseTasks(fs.readFileSync(tasksPath, 'utf8'));
  if (!tasks.length) throw new Error('No task checkboxes found');
  const waves = computeWaves(tasks);
  const done = tasks.filter(t => t.completed);
  const pending = tasks.filter(t => !t.completed);
  const phase = pending.length === 0 ? 'completed' : done.length > 0 ? 'executing' : 'tasks';
  const currentWave = pending.length ? Math.min(...waves.filter(w => w.tasks.some(t => !t.completed)).map(w => w.wave)) : waves.length;
  const last = done[done.length - 1];
  const now = new Date().toISOString();

  let state = fs.readFileSync(statePath, 'utf8');
  state = setScalar(state, 'phase', yamlScalar(phase));
  state = setScalar(state, 'current_wave', String(currentWave));
  state = setScalar(state, 'last_updated', yamlScalar(now));
  if (last) {
    const taskLabel = `Task ${last.id}: ${last.title}`;
    state = setScalar(state, 'last_task', yamlScalar(taskLabel));
  }

  const featureDir = path.basename(specDir);
  const indexPath = path.join(projectRoot, 'specs', 'features.yaml');
  let index = fs.existsSync(indexPath) ? fs.readFileSync(indexPath, 'utf8') : '';
  const escaped = featureDir.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const entryRe = new RegExp(`(^\\s*-\\s*name:\\s*["']?${escaped}["']?[\\s\\S]*?)(?=^\\s*-\\s*name:|\\s*$)`, 'm');
  if (!index || !entryRe.test(index)) {
    errors.push(`No matching feature entry for "${featureDir}" in specs/features.yaml`);
  } else {
    const match = index.match(entryRe)[1];
    let updated = setScalar(match, 'status', yamlScalar(phase === 'completed' ? 'completed' : 'in_progress'));
    updated = setScalar(updated, 'last_updated', yamlScalar(now));
    if (last) {
      updated = setScalar(updated, 'last_task', yamlScalar(`Task ${last.id}: ${last.title}`));
      updated = setScalar(updated, 'last_implemented_at', yamlScalar(now));
    }
    index = index.replace(entryRe, updated);
    index = setScalar(index, 'last_updated', yamlScalar(now));
  }

  const report = { feature: featureDir, phase, currentWave, done: done.length, pending: pending.length, lastTask: last ? `Task ${last.id}: ${last.title}` : null, errors };
  if (write && errors.length === 0) {
    fs.writeFileSync(statePath, state);
    fs.writeFileSync(indexPath, index);
    report.written = true;
  } else {
    report.written = false;
  }
  return report;
}

function main() {
  const args = process.argv.slice(2);
  const write = args.includes('--write');
  const dir = args.find(a => !a.startsWith('--'));
  if (!dir) {
    console.error('Usage: node sync-state.js specs/<slug> [--write]');
    process.exit(2);
  }
  try {
    const result = reconcile(path.resolve(process.cwd(), dir), write);
    console.log(JSON.stringify(result, null, 2));
    if (result.errors.length) process.exit(1);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}

if (require.main === module) main();
module.exports = { reconcile };
