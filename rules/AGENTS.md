# Spec-Driven Development

When this plugin is active, use the canonical `sdd-planner` skill in `skills/sdd-planner/SKILL.md` and its references rather than duplicating workflow rules here.

Core invariants:

1. Do not implement business code from an unapproved spec. Normal features pass through Requirements → Design → Tasks approval gates; Quick Spec may create all three artifacts in one pass but still waits for approval before coding.
2. Choose the smallest correct diff: eliminate unnecessary work, reuse the codebase, use the standard library/platform, use installed dependencies, then write minimal new code.
3. Map impact before editing: exports, callers, consumers, contracts, schemas, fixtures, tests, rollout and rollback. Update affected callers/tests in the same coherent change.
4. Execute by dependency waves, run each task's stated validation, and never mark a task complete on an unexecuted or failed validation. Stop after two failed attempts, record a blocker, and ask the user.
5. Use BDD-lite only as an optional behavior-discovery aid for ambiguous, stateful, money/access/integration or high-risk rules. It does not add Cucumber, `.feature` files, step definitions or a new test runner; scenarios must map to tests in the project's existing framework.
6. For ambiguous, high-impact or multi-stakeholder business rules, you may run the optional Business Discovery Panel described in `skills/sdd-planner/references/business-discovery-panel.md`. Specialists advise only and never edit files; the primary agent synthesizes evidence versus inference, escalates material disagreements to the user (never decides them by agent vote), and falls back to the normal workflow when delegation is unavailable.
7. Prefer the deterministic scripts (`scaffold.js`, `validate-spec.js`, `compute-waves.js`, `sync-state.js`) over hand-maintaining derived state and indices.
