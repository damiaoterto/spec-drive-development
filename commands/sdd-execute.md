---
description: Execute or resume tasks from an existing spec, wave by wave with validation
argument-hint: "<feature-name>"
---

Use the `sdd-planner` skill's **Execution** workflow: read `specs/features.yaml`
(and the feature's `state.lock.yaml`), run `validate-spec.js` and `sync-state.js`
first if available, then implement pending tasks respecting waves. Run each
task's validation command before marking it `- [x]`; if a task fails twice,
record a blocker in `state.lock.yaml` and stop to ask the user.

Feature: $ARGUMENTS
