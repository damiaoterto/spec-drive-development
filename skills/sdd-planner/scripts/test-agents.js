#!/usr/bin/env node
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '../../..');
const agentsDir = path.join(root, 'agents');
const expected = [
  'domain-expert',
  'operations-support',
  'risk-compliance',
  'customer-advocate',
  'critical-reviewer',
  'systems-architect',
];

function frontmatterField(text, name) {
  const match = text.match(new RegExp(`^${name}:\\s*(.+)$`, 'm'));
  return match ? match[1].trim() : '';
}

const files = fs.readdirSync(agentsDir).filter((file) => file.endsWith('.md')).sort();
assert.deepStrictEqual(files.map((file) => file.slice(0, -3)), [...expected].sort(), 'Plugin agents directory should contain the expected specialist definitions');

for (const name of expected) {
  const text = fs.readFileSync(path.join(agentsDir, `${name}.md`), 'utf8');
  assert(text.startsWith('---\n'), `${name} should start with YAML frontmatter`);
  assert.strictEqual(frontmatterField(text, 'name'), name, `${name} frontmatter name should match its file`);
  assert(frontmatterField(text, 'description').length > 40, `${name} needs a usable delegation description`);
  const tools = frontmatterField(text, 'tools');
  assert(tools.includes('Read') && tools.includes('Grep') && tools.includes('Glob'), `${name} should be explicitly read-only`);
  assert(!/(^|,\\s*)(Edit|Write|NotebookEdit)(\\s*,|$)/.test(tools), `${name} must not include write tools`);
  assert(/never edit/i.test(text), `${name} prompt should prohibit edits`);
}

const reference = fs.readFileSync(path.join(root, 'skills/sdd-planner/references/business-discovery-panel.md'), 'utf8');
const roleLabels = {
  'domain-expert': /Domain expert/i,
  'operations-support': /Operations and support/i,
  'risk-compliance': /Risk and compliance/i,
  'customer-advocate': /Customer advocate/i,
  'critical-reviewer': /Critical reviewer/i,
  'systems-architect': /Systems architect/i,
};
for (const [name, label] of Object.entries(roleLabels)) {
  assert(label.test(reference), `Business-discovery reference should describe the ${name} role`);
}
assert(/not.*vote|never resolve|no agent vote/i.test(reference), 'Reference should prohibit deciding business policy by vote');
assert(/If delegation is unavailable/i.test(reference), 'Reference should document delegation fallback');

const command = fs.readFileSync(path.join(root, 'commands/sdd-discover.md'), 'utf8');
assert(/Business Discovery Panel/.test(command), 'Discover command should route to the panel workflow');

console.log('All agent definition tests passed successfully.');
