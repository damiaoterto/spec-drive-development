# Tasks and waves phase

Read `resources/tasks-template.md`. Each task must be verifiable and include: linked requirements; files; reuse/smallest diff; change; expected code (signature, snippet or diff); rework prevention (callers/fixtures/schemas updated in the same step); concrete validation (command). When BDD-lite applies, link the task to a scenario and the corresponding test; otherwise omit it or explicitly mark `Acceptance scenario: N/A (...)`. Do not include placeholders as if they were a plan.

## Waves

- Group by real dependency, not by an arbitrary pipeline order.
- Declare `Depends on` only for true dependencies; do not add dependencies for convenience.
- Compute waves with `compute-waves.js specs/<slug>/tasks.md`. Fix cycles, missing/duplicate dependencies and file conflicts in the same wave.
- Tasks in the same wave are parallelizable only if they touch independent files/components and do not share inconsistent fixtures/contracts.
- For bugfix, place the regression test in the first wave, preferably before the fix when feasible.

## Gates

Update `state.lock.yaml` to `phase: "tasks"`, run `validate-spec.js` and fix all errors. Ask for final approval of the tasks before coding. `Expected code` is a working reference: if the real implementation requires a material deviation, update the spec/design and flag it before continuing.
