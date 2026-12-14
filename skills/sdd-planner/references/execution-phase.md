# Execution and resume

## Initial synchronization

1. Read `specs/features.yaml`, `state.lock.yaml`, `tasks.md` and the relevant artifacts. If they diverge, report it and use `sync-state.js` in dry-run before editing any file.
2. Run `validate-spec.js`; fix structure/reference errors before implementing.
3. Identify the current wave and the next pending task — do not pick a later-wave task while dependencies/requirements are pending.
4. If another session/agent already holds a lock for the same spec, do not execute in parallel; report ownership or ask for guidance.

## Implementation

- Follow `Expected code` and the smallest diff; if it is wrong, update the spec/design and point out the deviation.
- Update affected callers, fixtures and schemas in the same step.
- Do not introduce a dependency/abstraction/speculation without a recorded decision.
- For each task, run the command in `Validation` and record the result, files and an objective summary. Do not mark `- [x]` before validating.
- Failed twice on the same task: stop, record the blocker in `state.lock.yaml` (`blockers: [...]`, if that field exists or is created), keep the checklist unchecked and ask for a decision. Do not repeat indefinitely or “adjust the validation” just to pass.

## State

After each successful task:
- mark `- [x]` in `tasks.md`;
- run/review `sync-state.js` and apply `--write` only if the report is correct;
- append an entry to the `history` in `state.lock.yaml` (task, date, wave, files, validation, how it was done);
- update `last_task`, `last_updated`, `last_implemented_at` and `status` in the index via sync when possible.

When all waves are complete: sync to `phase: "completed"`, run the applicable validation suite and consider an audit (`lifecycle.md`) before archiving.
