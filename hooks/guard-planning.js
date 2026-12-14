#!/usr/bin/env node
// PreToolUse (Edit|Write) guard — OPT-IN only. It acts only when the target
// project explicitly contains specs/.sdd-guard-enabled. Without that marker
// it always allows the edit, so installing the plugin never blocks unrelated
// work. With the marker, while a spec is in planning (requirements/design)
// with no spec in tasks/executing, deny edits to code files outside specs/.
const fs = require('fs');
const path = require('path');

const CODE_EXT = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.py', '.go', '.rs', '.java', '.rb', '.php', '.cs', '.swift', '.kt', '.scala', '.sh']);

function allow() { process.stdout.write(JSON.stringify({})); }
function deny(reason) {
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: reason
    }
  }));
}

function main() {
  let input = '';
  process.stdin.on('data', (c) => { input += c; });
  process.stdin.on('end', () => {
    let data = {};
    try { data = JSON.parse(input || '{}'); } catch { allow(); return; }

    const filePath = (data.tool_input && (data.tool_input.file_path || data.tool_input.path)) || '';
    if (!filePath) { allow(); return; }
    const abs = path.isAbsolute(filePath) ? filePath : path.resolve(process.cwd(), filePath);
    const cwd = data.cwd ? path.resolve(data.cwd) : process.cwd();

    // Inside specs/ (or the plugin itself): always allowed.
    if (abs.startsWith(path.join(cwd, 'specs') + path.sep)) { allow(); return; }
    if (!CODE_EXT.has(path.extname(abs))) { allow(); return; }
    if (/[\\/]node_modules[\\/]/.test(abs)) { allow(); return; }

    const specsDir = path.join(cwd, 'specs');
    if (!fs.existsSync(specsDir)) { allow(); return; }
    // Opt-in marker: the project must explicitly enable the guard.
    if (!fs.existsSync(path.join(specsDir, '.sdd-guard-enabled'))) { allow(); return; }
    const phases = [];
    for (const d of fs.readdirSync(specsDir, { withFileTypes: true })) {
      if (!d.isDirectory() || d.name === 'archive') continue;
      const p = path.join(specsDir, d.name, 'state.lock.yaml');
      if (!fs.existsSync(p)) continue;
      const m = fs.readFileSync(p, 'utf8').match(/^phase:\s*"?([^"\n]+)"?/m);
      if (m) phases.push(m[1].trim());
    }
    const planning = phases.some((p) => p === 'requirements' || p === 'design');
    const executing = phases.some((p) => p === 'tasks' || p === 'executing');
    if (planning && !executing) {
      deny('spec-driven-dev: a spec is still in planning (requirements/design). Finish and approve the spec before editing code outside specs/. Run /sdd-plan or advance the phase in state.lock.yaml.');
      return;
    }
    allow();
  });
}

main();
