#!/usr/bin/env node
// Create an SDD feature/bugfix directory from local templates.
// Usage: node scaffold.js new <slug> --type feature|bugfix
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '../../..');
const resources = path.join(__dirname, '../resources');
const templates = {
  requirements: 'requirements-template.md',
  design: 'design-template.md',
  tasks: 'tasks-template.md',
  bugfix: 'bugfix-template.md',
  state: 'state-template.lock.yaml',
  features: 'features-template.yaml'
};

function readTemplate(name) { return fs.readFileSync(path.join(resources, templates[name]), 'utf8'); }
function today() { return new Date().toISOString(); }
function quote(value) { return JSON.stringify(value); }

function scaffold(slug, type = 'feature', projectRoot = process.cwd()) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('Slug must be lowercase kebab-case, e.g. add-export');
  if (!['feature', 'bugfix'].includes(type)) throw new Error('Type must be feature or bugfix');
  const specsDir = path.join(projectRoot, 'specs');
  const featureDir = path.join(specsDir, slug);
  if (fs.existsSync(featureDir)) throw new Error(`Spec already exists: ${featureDir}`);
  fs.mkdirSync(featureDir, { recursive: true });

  const title = slug.split('-').map(s => s[0].toUpperCase() + s.slice(1)).join(' ');
  if (type === 'feature') {
    fs.writeFileSync(path.join(featureDir, 'requirements.md'), readTemplate('requirements').replaceAll('<feature-name>', title));
  } else {
    fs.writeFileSync(path.join(featureDir, 'bugfix.md'), readTemplate('bugfix').replaceAll('<bug-name>', title));
  }
  fs.writeFileSync(path.join(featureDir, 'design.md'), readTemplate('design').replaceAll('<feature-name>', title));
  fs.writeFileSync(path.join(featureDir, 'tasks.md'), readTemplate('tasks').replaceAll('<feature-name>', title));
  fs.writeFileSync(path.join(featureDir, 'state.lock.yaml'), readTemplate('state')
    .replaceAll('<feature-name>', slug)
    .replace(/type: "feature"[^\n]*/, `type: "${type}" # feature | bugfix`)
    .replace(/phase: "requirements"[^\n]*/, 'phase: "requirements" # requirements | design | tasks | executing | completed')
    .replaceAll('<ISO-8601-date>', today()));

  const indexPath = path.join(specsDir, 'features.yaml');
  if (!fs.existsSync(indexPath)) {
    fs.writeFileSync(indexPath, `last_updated: ${quote(today())}\nfeatures:\n`);
  }
  let index = fs.readFileSync(indexPath, 'utf8');
  const entry = `  - name: ${quote(slug)}\n    directory: ${quote(`specs/${slug}`)}\n    type: ${quote(type)}\n    status: "planning"\n    created_at: ${quote(today())}\n    last_implemented_at: null\n    last_task: null\n    summary: ""\n`;
  if (!/^features:\s*$/m.test(index)) index += '\nfeatures:\n';
  index = index.replace(/^features:\s*$/m, `features:\n${entry.trimEnd()}`);
  index = index.replace(/^last_updated:.*$/m, `last_updated: ${quote(today())}`);
  fs.writeFileSync(indexPath, index);
  return featureDir;
}

function main() {
  const [, , action, slug, ...rest] = process.argv;
  if (action !== 'new' || !slug) {
    console.error('Usage: node scaffold.js new <slug> [--type feature|bugfix]');
    process.exit(2);
  }
  const typeIndex = rest.indexOf('--type');
  const type = typeIndex >= 0 ? rest[typeIndex + 1] : 'feature';
  try {
    console.log(`Created ${scaffold(slug, type)}; review the generated artifacts before approval.`);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}

if (require.main === module) main();
module.exports = { scaffold };
