#!/usr/bin/env node
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '../evals/cases.json');
const cases = JSON.parse(fs.readFileSync(file, 'utf8'));
assert(cases.length >= 5, 'Expected at least five behavior eval cases');
const ids = new Set();
for (const item of cases) {
  assert(item.id && !ids.has(item.id), `Missing or duplicate eval id: ${item.id}`);
  ids.add(item.id);
  assert(item.intent && item.input && Array.isArray(item.must) && item.must.length, `Incomplete eval case: ${item.id}`);
  assert(item.must.every(s => typeof s === 'string' && s.length > 8), `Invalid assertion in eval case: ${item.id}`);
}
console.log(`Eval case schema valid (${cases.length} cases).`);
console.log('Note: these are scenario specifications; run them with the target model/harness to evaluate prompt behavior.');
