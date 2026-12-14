#!/usr/bin/env node
// Stop hook: if tasks were checked off but the derived index/state look stale,
// leave a one-line reminder instead of silently drifting. Read-only.
const fs = require('fs');
const path = require('path');

function main() {
  const specsDir = path.join(process.cwd(), 'specs');
  if (!fs.existsSync(specsDir)) return;
  const notes = [];
  for (const d of fs.readdirSync(specsDir, { withFileTypes: true })) {
    if (!d.isDirectory() || d.name === 'archive') continue;
    const tasksPath = path.join(specsDir, d.name, 'tasks.md');
    const statePath = path.join(specsDir, d.name, 'state.lock.yaml');
    if (!fs.existsSync(tasksPath) || !fs.existsSync(statePath)) continue;
    const tasks = fs.readFileSync(tasksPath, 'utf8');
    const done = (tasks.match(/^[\s]*-\s*\[[xX]\]/gm) || []).length;
    const pending = (tasks.match(/^[\s]*-\s*\[ \]/gm) || []).length;
    const state = fs.readFileSync(statePath, 'utf8');
    const phase = (state.match(/^phase:\s*"?([^"\n]+)"?/m) || [])[1];
    if (done > 0 && phase !== 'executing' && phase !== 'completed') {
      notes.push(`${d.name}: ${done} task(s) done but phase is "${phase}".`);
    } else if (done > 0 && pending === 0 && phase !== 'completed') {
      notes.push(`${d.name}: all tasks done but phase is "${phase}" (expected "completed").`);
    }
  }
  if (notes.length) {
    process.stdout.write(JSON.stringify({
      systemMessage: `[spec-driven-dev] Before finishing, sync spec state: ${notes.join(' ')} Run sync-state.js or update state.lock.yaml + features.yaml.`
    }));
  }
}

main();
