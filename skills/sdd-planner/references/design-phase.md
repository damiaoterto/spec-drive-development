# Design phase

Read `resources/design-template.md`, `resources/bugfix-template.md` (when applicable) and the relevant profile in `references/profiles/`.

## Evidence before proposal

- Locate existing components, patterns, helpers, tests, configuration and dependencies.
- List affected exports/callers/consumers, contracts, schemas/migrations, fixtures and telemetry. Do not invent the impact radius.
- For bugfix, record current, expected and unchanged behavior; root-cause hypothesis and evidence; fix at the source, not a patch in each caller.

## Lean decision

Compare the smallest correct solution with real alternatives. Use the hierarchy: no code → local reuse → stdlib/platform → installed dependency → minimal new code. Assess lines/diff, coupling, tests, operation, rollback and maintenance risk. The lean option does not win if it violates a requirement.

### Risk classes

- **Low:** local, reversible, no shared contract/data. Short design and focused validation.
- **Medium:** new behavior, local integration, internal contract. Make compatibility, tests and rollback explicit.
- **High:** auth, payment, migration, public API, sensitive data, concurrency or rollout. Make security/privacy, observability, rollback plan, reversible migration when possible and regression tests explicit. BDD-lite may help, but only when linked to executable tests.

Set `risk`, `bdd_lite` and `phase` in `state.lock.yaml`; update the requirement/design if the classification changes.

## Required content in `design.md`

1. Architecture/components and boundaries, including a diagram only when it clarifies flow.
2. Contracts, types, payloads, errors, compatibility and migration criteria.
3. Alternatives and rationale for the smallest viable diff.
4. Impact radius: callers, exports, schemas, queues/events/config, tests/fixtures and side effects.
5. Test strategy with proposed commands and why they validate the `REQ-N` items.
6. Risk, observability, security/privacy, rollout and rollback.
7. Decisions (D1, D2...) and assumptions; open questions that block tasks.

Stop and ask for design approval. Do not move to tasks if a technically material decision is still open.
