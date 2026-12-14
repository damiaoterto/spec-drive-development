#!/usr/bin/env node
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { check } = require('./validate-spec');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sdd-validate-'));
const writeTasks = (fields, extra = '') => fs.writeFileSync(path.join(dir, 'tasks.md'), `### Wave 1\n- [ ] Task 1.1: Implement\n${fields}\n`);
const englishFields = `  - **Linked requirements:** REQ-1\n  - **Files:** \`src/a.js\`\n  - **Reuse / Shortest Diff:** native API\n  - **What to change:** implement behavior\n  - **Expected code:** function run()\n  - **Rework Prevention:** update caller\n  - **Validation:** npm test`;
const portugueseFields = `  - **Requisitos vinculados:** REQ-1\n  - **Arquivos:** \`src/a.js\`\n  - **Reuso / Menor Diff:** native API\n  - **O que alterar:** implement behavior\n  - **Código previsto:** function run()\n  - **Prevenção de Retrabalho:** update caller\n  - **Validação:** npm test`;

try {
  fs.writeFileSync(path.join(dir, 'requirements.md'), '# Requirements\n- **REQ-1:** WHEN A THE SYSTEM SHALL B\n');
  fs.writeFileSync(path.join(dir, 'design.md'), '# Design\n');
  writeTasks(englishFields);
  fs.writeFileSync(path.join(dir, 'state.lock.yaml'), 'phase: "tasks"\n');
  assert.deepStrictEqual(check(dir).errors, [], 'Well-formed English spec should have no errors');

  writeTasks(`  - **Linked requirements:** REQ-404`);
  const invalid = check(dir);
  assert(invalid.errors.length > 0, 'Missing fields and undefined req should be errors');
  assert(invalid.errors.some(e => /undefined requirement REQ-404/.test(e)), 'Should report undefined requirement');

  // Legacy Portuguese field labels remain accepted.
  writeTasks(portugueseFields);
  assert.deepStrictEqual(check(dir).errors, [], 'Legacy Portuguese labels should remain valid');

  // BDD-lite: high-risk spec warns when a requirement lacks a scenario; strict promotes the warning.
  writeTasks(englishFields);
  fs.writeFileSync(path.join(dir, 'state.lock.yaml'), 'risk: "high"\nphase: "tasks"\n');
  const bddMissing = check(dir);
  assert(bddMissing.warnings.some(w => /REQ-1.*BDD-lite scenario/.test(w)), 'High-risk spec should warn about missing BDD-lite scenario');
  assert(check(dir, true).errors.some(e => /\[strict\].*BDD-lite scenario/.test(e)), '--strict should promote BDD-lite warning to an error');

  // English BDD-lite labels satisfy the high-risk warning and acceptance reference.
  fs.writeFileSync(path.join(dir, 'requirements.md'), '# Requirements\n- **REQ-1:** WHEN A THE SYSTEM SHALL B\n  - **Scenario:** successful case\n    - **Given** a valid state\n    - **When** action occurs\n    - **Then** the expected result happens\n');
  writeTasks(`${englishFields}\n  - **Acceptance scenario:** REQ-1 — successful case -> \`test/a.spec.js\``);
  const bddPresent = check(dir);
  assert(!bddPresent.warnings.some(w => /BDD-lite/.test(w)), 'Scenario should satisfy the BDD-lite warning');
  assert.deepStrictEqual(bddPresent.errors, [], 'Scenario-linked English spec should have no errors');

  // Explicit N/A acceptance scenario is accepted.
  writeTasks(`${englishFields}\n  - **Acceptance scenario:** N/A — BDD-lite not applicable`);
  assert.deepStrictEqual(check(dir).errors, [], 'Explicit N/A acceptance scenario should be accepted');

  // Legacy Portuguese BDD labels are still recognized.
  fs.writeFileSync(path.join(dir, 'requirements.md'), '# Requirements\n- **REQ-1:** WHEN A THE SYSTEM SHALL B\n  - **Cenário:** successful case\n    - **Dado** a valid state\n    - **Quando** action occurs\n    - **Então** the expected result happens\n');
  writeTasks(`${portugueseFields}\n  - **Cenário de aceitação:** REQ-1 — successful case -> \`test/a.spec.js\``);
  assert.deepStrictEqual(check(dir).errors, [], 'Legacy Portuguese BDD labels should remain valid');

  console.log('All validate-spec tests passed successfully.');
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
