#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

class WaveError extends Error {
  constructor(message, kind) {
    super(message);
    this.kind = kind; // 'missing-dep' | 'cycle' | 'duplicate' | 'self-dep' | 'file-conflict'
  }
}

function parseTasks(markdown) {
  const lines = markdown.split(/\r?\n/);
  const tasks = [];
  let currentTask = null;

  for (const line of lines) {
    // Matches: - [ ] Task 1.1: Desc or - [x] 1.1: Desc
    const taskMatch = line.match(/^[\s]*-\s*\[([ xX])\]\s+(?:Task\s+)?([A-Za-z0-9._-]+)(?::|\s+-|\s+)?(.*)$/);
    if (taskMatch) {
      if (currentTask) tasks.push(currentTask);
      currentTask = {
        id: taskMatch[2].trim(),
        title: (taskMatch[3] || '').trim(),
        completed: taskMatch[1].toLowerCase() === 'x',
        deps: [],
        files: [],
        rawDetails: []
      };
      continue;
    }

    if (!currentTask) continue;

    // Dependencies: - **Depends on:** Task 1.1, Task 1.2 (or legacy Depende de / depends_on)
    const depMatch = line.match(/\*\*(?:Depends on|Depende de|depends_on):\*\*\s*(.*)$/i);
    if (depMatch) {
      const depStr = depMatch[1].replace(/[\[\]]/g, '');
      const deps = depStr
        .split(/[,;]/)
        .map(d => d.trim().replace(/^Task\s+/i, '').trim())
        .filter(Boolean);
      currentTask.deps.push(...deps);
    }

    // Files: - **Files:** `src/a.ts`, `src/b.ts` (or legacy Arquivos)
    const fileMatch = line.match(/\*\*(?:Files|Arquivos):\*\*\s*(.*)$/i);
    if (fileMatch) {
      const found = [...fileMatch[1].matchAll(/`([^`]+)`/g)].map(m => m[1].trim());
      currentTask.files.push(...found);
    }

    currentTask.rawDetails.push(line);
  }

  if (currentTask) tasks.push(currentTask);
  return tasks;
}

function assertNoDuplicates(tasks) {
  const seen = new Map();
  for (const t of tasks) {
    if (seen.has(t.id)) {
      throw new WaveError(`Duplicate task id "${t.id}" (titles: "${seen.get(t.id)}" and "${t.title}").`, 'duplicate');
    }
    seen.set(t.id, t.title);
  }
}

function assertDepsExist(taskMap) {
  for (const task of taskMap.values()) {
    for (const dep of task.deps) {
      if (dep === task.id) throw new WaveError(`Task "${task.id}" depends on itself.`, 'self-dep');
      if (!taskMap.has(dep)) throw new WaveError(`Task "${task.id}" depends on "${dep}", which does not exist.`, 'missing-dep');
    }
  }
}

function computeWaves(tasks) {
  assertNoDuplicates(tasks);
  const taskMap = new Map(tasks.map(t => [t.id, t]));
  assertDepsExist(taskMap);
  const remaining = new Map(taskMap);
  const resolved = new Set();
  const waves = [];
  let waveIndex = 1;

  while (remaining.size > 0) {
    const wave = [];
    for (const task of remaining.values()) if (task.deps.every(d => resolved.has(d))) wave.push(task);
    if (wave.length === 0) {
      const stuck = Array.from(remaining.values())
        .map(t => `${t.id} (waiting on: ${t.deps.filter(d => remaining.has(d)).join(', ')})`)
        .join('; ');
      throw new WaveError(`Circular dependency detected among tasks: ${stuck}.`, 'cycle');
    }

    // Parallel-safety: two tasks in the same wave must not edit the same file.
    const owner = new Map();
    for (const task of wave) {
      for (const file of task.files) {
        if (owner.has(file) && owner.get(file) !== task.id) {
          throw new WaveError(
            `File conflict in Wave ${waveIndex}: "${file}" is edited by both Task ${owner.get(file)} and Task ${task.id}. ` +
            'They cannot run in parallel — add an explicit dependency between them.',
            'file-conflict'
          );
        }
        owner.set(file, task.id);
      }
    }

    waves.push({ wave: waveIndex++, tasks: wave });
    for (const task of wave) {
      resolved.add(task.id);
      remaining.delete(task.id);
    }
  }
  return waves;
}

function main() {
  const args = process.argv.slice(2);
  const jsonMode = args.includes('--json');
  const filePath = args.find(a => !a.startsWith('--'));
  if (!filePath) {
    console.error('Usage: node compute-waves.js <path-to-tasks.md> [--json]');
    process.exit(1);
  }

  const absolutePath = path.resolve(process.cwd(), filePath);
  if (!fs.existsSync(absolutePath)) {
    console.error(`File not found: ${absolutePath}`);
    process.exit(1);
  }
  const content = fs.readFileSync(absolutePath, 'utf8');
  const tasks = parseTasks(content);
  if (tasks.length === 0) {
    console.error('No tasks found in the Markdown file.');
    process.exit(1);
  }

  try {
    const waves = computeWaves(tasks);
    if (jsonMode) {
      console.log(JSON.stringify({ totalTasks: tasks.length, totalWaves: waves.length, waves }, null, 2));
      return;
    }
    console.log(`\n=== Dependency Waves (${waves.length} waves, ${tasks.length} tasks) ===\n`);
    for (const wave of waves) {
      console.log(`--- Wave ${wave.wave} (${wave.tasks.length} task${wave.tasks.length > 1 ? 's' : ''} parallelizable) ---`);
      for (const task of wave.tasks) {
        const status = task.completed ? '✓' : ' ';
        const deps = task.deps.length > 0 ? ` (depends on: ${task.deps.join(', ')})` : ' (no dependencies)';
        console.log(`  [${status}] Task ${task.id}: ${task.title}${deps}`);
      }
      console.log('');
    }
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}

if (require.main === module) main();
module.exports = { parseTasks, computeWaves, assertNoDuplicates, assertDepsExist, WaveError };
