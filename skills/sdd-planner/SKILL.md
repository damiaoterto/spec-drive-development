---
name: sdd-planner
description: >-
  Plans and executes software changes with Spec-Driven Development (SDD): requirements, lean design, wave-based tasks, and validation. Use to plan a feature, fix a bug with a spec, generate a quick spec, review specs, run an optional business-discovery panel for ambiguous or high-impact business rules, or execute/resume tasks. Also recognizes Portuguese requests. Do not use for conceptual questions, general explanations, or changes without code/spec.
---

# Spec-Driven Development Planner

Route to one of the modes: **feature**, **bugfix**, **quick spec**, **review**, **execute/resume**, **audit**, **archive**, or **business discovery**. Read only the reference needed for the current phase; templates live in `resources/` and scripts in `scripts/`.

## Invariant principles

1. **Smallest correct diff:** eliminate what is unnecessary → reuse the project → use platform/stdlib → installed dependencies → minimal new code. Never install a dependency for the convenience of a few lines.
2. **Discover before assuming:** inspect files, patterns, test commands and relevant callers before claiming something exists or proposing code. Separate facts, hypotheses and pending decisions.
3. **Explicit approval:** in a normal feature, requirements, design and tasks are separate gates. Do not advance a phase without user approval. Quick spec is the only flow that groups the artifacts, but it still asks for approval before coding.
4. **No avoidable rework:** map exports, callers, contracts, schemas, fixtures, migrations and affected tests; update them in the same coherent change.
5. **Real validation:** never declare a test or command passed without running it and reporting the result.
6. **No fictional success:** if a command fails twice, stop, record a blocker and ask for a decision instead of looping.

## Artifacts

For each change, use `specs/<slug>/`: `requirements.md` (or `bugfix.md`), `design.md`, `tasks.md`, `state.lock.yaml`; register the feature in `specs/features.yaml`. For execution/resume, first read the index, state, tasks and relevant spec/design.

## Routing and references

- **Feature / requirements:** read [requirements-phase.md](./references/requirements-phase.md).
- **Design / architecture and risk:** read [design-phase.md](./references/design-phase.md); when useful, a profile in [profiles/](./references/profiles/).
- **Tasks / waves:** read [tasks-phase.md](./references/tasks-phase.md).
- **Execution / resume:** read [execution-phase.md](./references/execution-phase.md).
- **BDD-lite (optional):** read [bdd-lite.md](./references/bdd-lite.md) only when the user asks or the risk/behavior justifies it.
- **Business discovery panel (optional):** read [business-discovery-panel.md](./references/business-discovery-panel.md) when the user explicitly requests a panel/council, or when planning reveals ambiguous, high-impact or multi-stakeholder business rules. The panel produces findings and open decisions, never approved requirements.
- **Review, audit, archive:** read [lifecycle.md](./references/lifecycle.md).
- **Bugfix:** use `resources/bugfix-template.md`; capture current/expected/unchanged behavior and RCA before decomposing tasks. Must include a regression test.
- **Quick spec:** generate requirements, design and tasks in one pass only for clear, small scope. If a decision changes interfaces, data, risk or business outcome, flag it as a hypothesis and ask before fixing it. Initial state `phase: "tasks"`; do not code without approval.

## Business discovery panel (optional)

- Invoke only when the panel is requested or clearly useful; small, clear, low-impact changes skip it.
- Use the plugin subagents under `agents/` (for example `spec-driven-dev:domain-expert`) when delegation is available. Select 2–4 relevant roles, not the full roster.
- Call specialists in parallel with the same briefing: problem, inspected evidence, open questions, and the common response format from the reference. Do not pass peer conclusions in the first round.
- The primary agent synthesizes: evidence, inference, recommendation, assumptions, agreements, disagreements, exceptions, risks and questions. **Never resolve a business decision by agent vote.**
- Present material questions to the user; after decisions or explicit deferral, write requirements, marking remaining assumptions as open questions.
- If delegation is unavailable, refused or unsuitable, say so plainly and continue with the normal workflow. Do not claim a panel ran.
- Specialists are read-only and never edit spec or code files.

## Local tools

- `node skills/sdd-planner/scripts/scaffold.js new <slug> [--type feature|bugfix]` creates initial artifacts from the templates. Review them afterwards; never treat placeholders as an approved specification.
- `node skills/sdd-planner/scripts/validate-spec.js specs/<slug>` validates structure/references. `--strict` promotes warnings to errors.
- `node skills/sdd-planner/scripts/compute-waves.js specs/<slug>/tasks.md` validates dependencies and prints waves; detects cycles, missing dependencies, duplicate IDs and file conflicts in the same wave.
- `node skills/sdd-planner/scripts/sync-state.js specs/<slug>` is a dry-run. Use `--write` only after reviewing the report; it updates derivable state and index fields.
- `npm test` runs the plugin tests when executed at this repository's root.

## Language and conventions

Respond in the user's language. Write artifacts in the project/user language, preserving stable `REQ-N` IDs, task IDs, paths and structural fields that the scripts recognize. Do not translate a public API, file name or existing contract without need. The plugin's own documentation and prompts are maintained in English; the validator accepts legacy Portuguese field labels.

## Definition of done

Spec: validated, requirements linked to tasks, waves coherent, approval received. Implementation: declared validations run, callers/fixtures handled, tasks and state synchronized, result and limitations reported. The skill never promises “zero rework”; its goal is to reduce predictable rework and make scope changes visible.
