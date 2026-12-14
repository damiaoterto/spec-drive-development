#!/usr/bin/env node
// Deterministic validator for SDD artifacts. Usage:
//   node validate-spec.js specs/<name> [--strict]
// Checks IDs, REQ references, required task fields, graph/waves, state, risk,
// and optional BDD-lite scenarios. No external dependencies.
const fs = require('fs');
const path = require('path');
const { parseTasks, computeWaves, WaveError } = require('./compute-waves');

const REQUIRED = [
  ['Linked requirements|Requisitos vinculados', 'linked requirements'],
  ['Files|Arquivos', 'target files'],
  ['Reuse / Shortest Diff|Reuso / Menor Diff', 'reuse/shortest diff'],
  ['What to change|O que alterar', 'change description'],
  ['Rework Prevention|Prevenção de Retrabalho', 'impact/rework prevention'],
  ['Validation|Validação', 'validation command']
];
const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function check(dir, strict = false) {
  const errors = [];
  const warnings = [];
  const reqFile = path.join(dir, 'requirements.md');
  const bugFile = path.join(dir, 'bugfix.md');
  const designFile = path.join(dir, 'design.md');
  const tasksFile = path.join(dir, 'tasks.md');
  const stateFile = path.join(dir, 'state.lock.yaml');
  const requirementsPath = fs.existsSync(reqFile) ? reqFile : bugFile;

  if (!fs.existsSync(requirementsPath)) errors.push('Missing requirements.md or bugfix.md');
  if (!fs.existsSync(designFile)) warnings.push('Missing design.md');
  if (!fs.existsSync(tasksFile)) errors.push('Missing tasks.md');
  if (!fs.existsSync(stateFile)) errors.push('Missing state.lock.yaml');
  if (!fs.existsSync(tasksFile)) return { errors, warnings };

  const requirements = fs.existsSync(requirementsPath) ? fs.readFileSync(requirementsPath, 'utf8') : '';
  const tasksMd = fs.readFileSync(tasksFile, 'utf8');
  const taskList = parseTasks(tasksMd);
  const taskIds = new Set(taskList.map(t => t.id));
  if (!taskList.length) errors.push('No task checkboxes found in tasks.md');
  if (taskIds.size !== taskList.length) errors.push('Task IDs must be unique');

  const reqIds = new Set([...requirements.matchAll(/\bREQ-[A-Za-z0-9._-]+\b/g)].map(m => m[0]));
  if (fs.existsSync(requirementsPath) && reqIds.size === 0 && !fs.existsSync(bugFile)) errors.push('No REQ-N identifiers found in requirements.md');

  // Recognize scenarios colocated with a requirement, regardless of whether
  // the heading is inline (REQ-1 — Scenario) or a nested bullet (Given/When/Then);
  // legacy Portuguese headings (Cenário / Dado / Quando / Então) remain accepted.
  const bddScenarioReqs = new Set();
  const lines = requirements.split(/\r?\n/);
  let activeReq = null;
  let scenarioDepth = -1;
  for (const line of lines) {
    const req = line.match(/\b(REQ-[A-Za-z0-9._-]+)\b/);
    if (req) { activeReq = req[1]; scenarioDepth = -1; }
    const indent = (line.match(/^[ \t]*/) || [''])[0].replace(/\t/g, '  ').length;
    if (activeReq && /\*\*(?:Cenário|Scenario)\b/i.test(line)) {
      bddScenarioReqs.add(activeReq);
      scenarioDepth = indent;
    } else if (activeReq && scenarioDepth >= 0 && /^\s*[-*]\s*\*\*(?:Dado|Quando|Então|E|Given|When|Then|And)\b/i.test(line)) {
      bddScenarioReqs.add(activeReq);
    } else if (scenarioDepth >= 0 && line.trim() && indent <= scenarioDepth && !/^\s*[-*]/.test(line)) {
      scenarioDepth = -1;
    }
  }

  const linkedReqs = new Set();
  for (const task of taskList) {
    for (const line of task.rawDetails) {
      if (/\*\*(?:Requisitos vinculados|Linked requirements):\*\*/i.test(line)) {
        for (const m of line.matchAll(/REQ-[A-Za-z0-9._-]+/g)) linkedReqs.add(m[0]);
      }
    }
    for (const [pattern, label] of REQUIRED) {
      const re = new RegExp(`\\*\\*(?:${pattern}):\\*\\*\\s*(.+)`, 'i');
      const found = task.rawDetails.some(line => {
        const m = line.match(re);
        return m && m[1].trim() && !/^<.*>$/.test(m[1].trim());
      });
      if (!found) errors.push(`Task ${task.id}: missing or empty ${label} field`);
    }
    if (!task.rawDetails.some(line => /\*\*(?:Código previsto|Expected code):\*\*/i.test(line))) {
      warnings.push(`Task ${task.id}: no Expected code snippet or signature`);
    }

    const acceptanceLines = task.rawDetails.filter(line => /\*\*(?:Cenário de aceitação|Acceptance scenario):\*\*/i.test(line));
    for (const line of acceptanceLines) {
      const text = line.replace(/^\s*[-*]\s*\*\*(?:Cenário de aceitação|Acceptance scenario):\*\*\s*/i, '').trim();
      if (!text || /^<.*>$/.test(text)) errors.push(`Task ${task.id}: Acceptance scenario must contain a reference when declared`);
      else if (!/^N\/A\b/i.test(text) && !/REQ-[A-Za-z0-9._-]+/.test(text)) errors.push(`Task ${task.id}: Acceptance scenario must reference a REQ-N or explicitly state N/A`);
      else if (/REQ-[A-Za-z0-9._-]+/.test(text) && !/->|→|\b(?:test|spec|teste)\b/i.test(text)) {
        warnings.push(`Task ${task.id}: acceptance scenario should identify its corresponding test`);
      }
    }
  }

  for (const linked of linkedReqs) {
    if (!reqIds.has(linked) && !fs.existsSync(bugFile)) errors.push(`Task references undefined requirement ${linked}`);
  }
  for (const req of reqIds) if (!linkedReqs.has(req)) warnings.push(`${req} is not linked to any task`);

  try {
    const waves = computeWaves(taskList);
    const declared = [...tasksMd.matchAll(/^###\s+Wave\s+(\d+)/gim)].map(m => Number(m[1]));
    if (declared.length && new Set(declared).size !== declared.length) errors.push('Duplicate declared Wave headings');
    const computed = new Set(waves.map(w => w.wave));
    for (const wave of declared) if (!computed.has(wave)) warnings.push(`Declared Wave ${wave} has no tasks at that dependency depth`);
    if (declared.length && declared.length < waves.length) errors.push(`tasks.md declares ${declared.length} waves but dependencies require ${waves.length}`);
  } catch (err) {
    if (err instanceof WaveError) errors.push(`Dependency graph: ${err.message}`);
    else errors.push(`Cannot validate dependency graph: ${err.message}`);
  }

  if (fs.existsSync(stateFile)) {
    const state = fs.readFileSync(stateFile, 'utf8');
    const phase = (state.match(/^phase:\s*"?([^"\n]+)"?/m) || [])[1];
    const risk = (state.match(/^risk:\s*"?([^"\n]+)"?/m) || [])[1];
    const bddLite = (state.match(/^bdd_lite:\s*(true|false)\s*$/mi) || [])[1];
    if (risk && !['low', 'medium', 'high'].includes(risk)) errors.push(`Unknown risk "${risk}" (expected low, medium or high)`);
    if (bddLite && !['true', 'false'].includes(bddLite.toLowerCase())) errors.push('bdd_lite must be true or false');
    if (risk === 'high' || (bddLite && bddLite.toLowerCase() === 'true')) {
      for (const req of reqIds) if (!bddScenarioReqs.has(req)) warnings.push(`${req} has no BDD-lite scenario in a high-risk/BDD-enabled spec`);
    }
    const done = taskList.filter(t => t.completed).length;
    const pending = taskList.length - done;
    if (!phase) errors.push('state.lock.yaml has no phase');
    if (phase === 'completed' && pending > 0) errors.push(`phase is completed but ${pending} task(s) are pending`);
    if (phase !== 'completed' && pending === 0 && taskList.length) warnings.push('All tasks are checked but phase is not completed');
    if (!['requirements', 'design', 'tasks', 'executing', 'completed'].includes(phase)) errors.push(`Unknown phase "${phase}"`);
  }

  if (strict && warnings.length) errors.push(...warnings.map(w => `[strict] ${w}`));
  return { errors, warnings };
}

function main() {
  const args = process.argv.slice(2);
  const strict = args.includes('--strict');
  const dir = args.find(a => !a.startsWith('--'));
  if (!dir) { console.error('Usage: node validate-spec.js <spec-directory> [--strict]'); process.exit(2); }
  const result = check(path.resolve(process.cwd(), dir), strict);
  for (const w of result.warnings) console.warn(`WARN: ${w}`);
  for (const e of result.errors) console.error(`ERROR: ${e}`);
  if (result.errors.length) process.exit(1);
  console.log(`Spec valid${result.warnings.length ? ` with ${result.warnings.length} warning(s)` : ''}.`);
}

if (require.main === module) main();
module.exports = { check };
