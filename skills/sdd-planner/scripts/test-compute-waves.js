#!/usr/bin/env node
const assert = require('assert');
const { parseTasks, computeWaves } = require('./compute-waves');

// Test 1: Linear and parallel dependencies, using the maintained English labels.
const md = `
- [ ] Task A: Foundation 1
- [ ] Task B: Foundation 2
- [ ] Task C: Uses A
  - **Depends on:** Task A
- [ ] Task D: Uses B and C
  - **Depends on:** Task B, Task C
`;

const tasks = parseTasks(md);
assert.strictEqual(tasks.length, 4, 'Should parse 4 tasks');
const waves = computeWaves(tasks);
assert.strictEqual(waves.length, 3, 'Should produce 3 waves');
assert.deepStrictEqual(waves[0].tasks.map(t => t.id), ['A', 'B'], 'Wave 1 should have A and B');
assert.deepStrictEqual(waves[1].tasks.map(t => t.id), ['C'], 'Wave 2 should have C');
assert.deepStrictEqual(waves[2].tasks.map(t => t.id), ['D'], 'Wave 3 should have D');

// Test 2: Circular dependency throws (mentions the waiting-on chain).
const cyclicMd = `
- [ ] Task X: Loop 1
  - **Depends on:** Task Y
- [ ] Task Y: Loop 2
  - **Depends on:** Task X
`;
assert.throws(
  () => computeWaves(parseTasks(cyclicMd)),
  (err) => err.kind === 'cycle' && /Circular dependency/.test(err.message),
  'Should detect cycle with kind'
);

// Test 3: Missing dependency is a different error than a cycle.
const missingMd = `
- [ ] Task A: Uses ghost
  - **Depends on:** Task ZZZ
`;
assert.throws(
  () => computeWaves(parseTasks(missingMd)),
  (err) => err.kind === 'missing-dep' && /does not exist/.test(err.message),
  'Should report missing dependency distinctly'
);

// Test 4: Duplicate task id.
const dupMd = `
- [ ] Task A: One
- [ ] Task A: Two
`;
assert.throws(() => computeWaves(parseTasks(dupMd)), (err) => err.kind === 'duplicate', 'Should reject duplicate ids');

// Test 5: Self dependency.
const selfMd = `
- [ ] Task A: Self
  - **Depends on:** Task A
`;
assert.throws(() => computeWaves(parseTasks(selfMd)), (err) => err.kind === 'self-dep', 'Should reject self dependency');

// Test 6: Same-wave file conflict (parallel edits to one file).
const conflictMd = `
- [ ] Task A: Edit shared
  - **Files:** \`src/shared.ts\`
- [ ] Task B: Also edit shared
  - **Files:** \`src/shared.ts\`
`;
assert.throws(
  () => computeWaves(parseTasks(conflictMd)),
  (err) => err.kind === 'file-conflict' && /File conflict/.test(err.message),
  'Should reject same-wave file conflict'
);

// Test 7: Same file in different waves is fine; parallel disjoint files are fine.
const okMd = `
- [ ] Task A: Edit shared
  - **Files:** \`src/shared.ts\`
- [ ] Task B: Independent file
  - **Files:** \`src/other.ts\`
`;
assert.strictEqual(computeWaves(parseTasks(okMd)).length, 1, 'Disjoint files may parallelize');
const seqMd = `
- [ ] Task A: Edit shared
  - **Files:** \`src/shared.ts\`
- [ ] Task B: Edit shared after A
  - **Depends on:** Task A
  - **Files:** \`src/shared.ts\`
`;
assert.strictEqual(computeWaves(parseTasks(seqMd)).length, 2, 'Sequential same-file edits are fine');

// Test 8: Continue to parse legacy Portuguese field labels.
const legacyMd = `
- [ ] Task A: Legacy dependency
  - **Depende de:** Task B
- [ ] Task B: Legacy file label
  - **Arquivos:** \`src/legacy.ts\`
`;
const legacyTasks = parseTasks(legacyMd);
assert.deepStrictEqual(legacyTasks[0].deps, ['B'], 'Should parse legacy Portuguese dependency label');
assert.deepStrictEqual(legacyTasks[1].files, ['src/legacy.ts'], 'Should parse legacy Portuguese files label');
console.log('All compute-waves tests passed successfully.');
