# Requirements phase

Read `resources/requirements-template.md` and write `requirements.md` in the agreed language.

1. First read the request and the relevant existing documentation/code. Ask questions only about gaps that change value, behavior, limits, permissions, compatibility or acceptance. Group related questions; do not interrogate about details the code already answers.
2. Separate facts, hypotheses, constraints, decisions made and open questions. Do not silently turn a hypothesis into a requirement.
3. Record goal/actor/value and in-scope/out-of-scope.
4. Each acceptance criterion needs a stable unique ID (`REQ-1`...), observable behavior, condition and result. Use EARS as a way to express the rule, not as a ritual: `WHEN [condition] THE SYSTEM SHALL [result]`. For always-applicable behavior, use `THE SYSTEM SHALL ...`; for state/event/condition, use the EARS form that best represents the rule.
5. Indicate input validation, errors, limits, permissions, sensitive data, performance/compatibility only when applicable. Do not invent SLOs or non-functional requirements.
6. BDD-lite is optional: do not generate scenarios yet unless explicitly requested or examples are needed to clarify ambiguous rules, states, money, access, integrations or high risk. If it applies, read `bdd-lite.md`. Avoid duplicating EARS as prose.
7. Optional scaffold: `node skills/sdd-planner/scripts/scaffold.js new <slug>`. Fix all placeholders and inspect the result.
8. Update `specs/features.yaml` and `state.lock.yaml` with status `planning` / phase `requirements`, without replacing an existing entry.
9. Run `validate-spec.js` when tasks already exist; during the requirements phase, check IDs and clarity manually.
10. Stop and ask for approval of the requirements. Do not generate design before acceptance, except in quick spec.
11. If the request contains ambiguous, high-impact or multi-stakeholder business rules, consider offering the optional business-discovery panel (`business-discovery-panel.md`) before finalizing requirements. When invoked, it produces findings and open decisions for the user; the requirements still need approval.

Useful questions: “What observable outcome confirms success?”, “What should happen if...?”, “Is there a limit, role or prior state that changes the result?”, “What explicitly should not change?”. Ask only what is not already in context.
