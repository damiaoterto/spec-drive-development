#!/usr/bin/env node
// SessionStart hook: inject a compact summary of specs/ into context so a new
// session knows which features exist, their phase and the last done task —
// without the agent having to discover it. Read-only; never mutates anything.
const fs = require('fs');
const path = require('path');

function main() {
  const cwd = process.cwd();
  const specsDir = path.join(cwd, 'specs');
  if (!fs.existsSync(specsDir)) return;

  const lines = [];
  const featuresYaml = path.join(specsDir, 'features.yaml');
  if (fs.existsSync(featuresYaml)) {
    const raw = fs.readFileSync(featuresYaml, 'utf8');
    const names = [...raw.matchAll(/^\s*-\s*name:\s*"?([^"\n]+)"?/gm)].map((m) => m[1].trim());
    const active = [...raw.matchAll(/status:\s*"?(\w+)"?/g)].map((m) => m[1]);
    const open = active.filter((s) => s !== 'completed').length;
    lines.push(`specs/features.yaml: ${names.length} feature(s), ${open} open.`);
    if (names.length) lines.push(`Features: ${names.join(', ')}.`);
  }

  const dirs = fs.readdirSync(specsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== 'archive');
  const inFlight = [];
  for (const d of dirs) {
    const statePath = path.join(specsDir, d.name, 'state.lock.yaml');
    if (!fs.existsSync(statePath)) continue;
    const raw = fs.readFileSync(statePath, 'utf8');
    const phase = (raw.match(/^phase:\s*"?([^"\n]+)"?/m) || [])[1];
    if (phase && phase !== 'completed') inFlight.push(`${d.name} (${phase})`);
  }
  if (inFlight.length) lines.push(`In flight: ${inFlight.join(', ')}.`);

  if (!lines.length) return;
  const context = [
    '[spec-driven-dev] Specs found in this project:',
    ...lines,
    'Use the sdd-planner skill to plan or resume work. Read specs/features.yaml and the relevant state.lock.yaml before acting.'
  ].join('\n');

  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: context }
  }));
}

main();
