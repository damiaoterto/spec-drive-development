# Spec-Driven Development Pro

A Claude Code and Antigravity plugin for turning change requests into lean, validated specifications executed in dependency waves. It emphasizes the smallest correct diff, evidence from the codebase and less avoidable rework. Includes **optional BDD-lite without Cucumber**: behavior examples are used only when ambiguity or risk warrants them.

## What changed in v3.1

- Refactored `sdd-planner` skill as a router with progressive phase references, project profiles (API, web frontend, CLI, mobile and data migration), and review/audit/archive modes.
- Deterministic scripts for scaffolding, validation, wave calculation and state synchronization.
- Templates covering risk, observability, security/privacy, rollout and rollback.
- Detection of cycles, missing dependencies, duplicate IDs, self-dependencies and file conflicts in the same wave.
- Claude Code commands and manifests, safe hooks and CI.
- Optional BDD-lite with risk/ambiguity triggers and REQ → scenario → test traceability.
- **Business Discovery Panel**: optional specialist subagents analyze ambiguous/high-impact business rules in parallel; the primary agent synthesizes evidence, inferences and disagreements for user decisions. Agents are advisory and read-only.
- Complete example in `skills/sdd-planner/examples/mini-feature/` and behavioral eval cases in `skills/sdd-planner/evals/cases.json`.

## Installation

### Claude Code

The plugin structure passes `claude plugin validate .`. For local development, load this directory as a plugin:

```bash
claude --plugin-dir <absolute-path>
```

Marketplace publication/installation is not configured: this checkout does not include a `marketplace.json` catalog. The manifest is in `.claude-plugin/plugin.json`, commands in `commands/`, plugin subagents in `agents/`, and hooks in `hooks/hooks.json`.

| Command | When to use |
|---|---|
| `/sdd-plan` | Plan a feature through requirements, design and tasks, with approval gates. |
| `/sdd-quick` | Generate spec artifacts in one pass for a small, clear scope; still asks for approval before coding. |
| `/sdd-fix` | Diagnose a bug with current/expected behavior, root-cause analysis and a regression test. |
| `/sdd-execute` | Execute or resume tasks by waves, validating each task before completion. |
| `/sdd-discover` | Run a read-only specialist panel to discover ambiguous or high-impact business rules. |

The `sdd-planner` skill also routes review, audit and archive requests. For panel roles, procedure, response format and boundaries, see `skills/sdd-planner/references/business-discovery-panel.md`.

> `claude plugin validate .` may report directory warnings — this checkout currently has no plugin icon and the validator recommends marketplace/host metadata. These do not change manifest validation success.

### Antigravity

The root `plugin.json` preserves compatibility metadata and suggested prompts.

### Use without managed installation

Copy `rules/AGENTS.md` into the consumer project and invoke the `sdd-planner` skill when available. Scripts can be run from this checkout:

```bash
node skills/sdd-planner/scripts/scaffold.js new my-feature --type feature
node skills/sdd-planner/scripts/validate-spec.js specs/my-feature
node skills/sdd-planner/scripts/validate-spec.js specs/my-feature --strict
node skills/sdd-planner/scripts/compute-waves.js specs/my-feature/tasks.md
node skills/sdd-planner/scripts/sync-state.js specs/my-feature           # dry run
node skills/sdd-planner/scripts/sync-state.js specs/my-feature --write   # write derived fields
```

`scaffold.js` accepts `--type feature|bugfix`. `--strict` turns validator warnings into errors. `sync-state.js` writes only when explicitly passed `--write`; review the report before applying synchronization.

## Workflow

1. **Requirements** — inspect codebase evidence, separate facts from hypotheses, and define observable criteria with stable `REQ-N` IDs; use EARS when it clarifies the rule.
2. **Business discovery (optional)** — for ambiguous, high-impact or multi-stakeholder rules, the primary agent may select two to four relevant specialist perspectives. Specialists investigate independently and return sourced findings; the primary agent identifies agreements, disagreements, risks and open questions. The user decides material business questions; consensus is not approval. Small, clear changes skip the panel. If delegation is unavailable, planning continues without claiming a panel ran.
3. **Design** — propose the smallest correct diff and map actual impact, risk, tests, security/privacy, observability, rollout and rollback; load only relevant profiles.
4. **Tasks** — split work into verifiable tasks, link requirements to tasks, state files and concrete validation, and group by real dependencies into waves.
5. **Execution/resume** — validate spec/state before edits, execute waves in order and run each task's stated validation before marking it complete. After two consecutive failures, record a blocker and stop for user guidance.
6. **Review/audit/archive** — review coverage and evidence, audit implementation against the spec, and archive only with authorization.

In normal flows, stop for approval between requirements, design and tasks. **Quick spec** groups artifact creation but still requires approval before coding.

## Business Discovery Panel

The panel is an optional discovery and challenge process, not an autonomous policy-making group.

- **Roles:** domain expert, operations/support, risk/compliance, customer advocate, critical reviewer and systems architect. Select only relevant roles, usually two to four.
- **First round:** specialists receive a bounded briefing and focused question, work independently (without peer conclusions when possible), and return evidence, inferences, candidate rules, risks, questions and confidence/gaps.
- **Synthesis:** the primary agent distinguishes sourced evidence from inference/recommendation/assumption and identifies agreements, material disagreements, exceptions and evidence gaps.
- **Decision authority:** no agent vote. Material unresolved business decisions are presented to the user or an authoritative stakeholder with options and consequences.
- **Limits:** specialists are read-only; they do not edit specs or code, and their personas do not represent real stakeholder consultation or legal advice. If no authoritative evidence exists, uncertainty stays visible.
- **Fallback:** if subagent delegation is unavailable, refused or unsuitable, say no panel ran and continue with direct analysis and focused questions.

See `skills/sdd-planner/references/business-discovery-panel.md` and the role definitions in `agents/`.

## BDD-lite (optional)

BDD-lite is a behavior-discovery aid, not a Cucumber integration. Use Given/When/Then examples when ambiguity or relevant risk exists (e.g. payment, state, permission or integration). Keep scenarios few and observable, and link each one to a test in the framework already used by the project:

```md
- **REQ-1:** WHEN a payment is approved, THE SYSTEM SHALL release the order.
  - **Scenario:** order released after approved payment
    - **Given** an order awaiting payment
    - **When** payment is approved
    - **Then** the order is released
```

In the task, link the scenario to a test:

```md
- **Acceptance scenario:** REQ-1 — order released after approved payment -> `tests/orders/payment-approved.spec.ts`
```

For `risk: "high"`, normal validation warns when a requirement has no scenario; `--strict` promotes the warning to an error. When BDD-lite does not apply, explicitly record `Acceptance scenario: N/A`. Normal-risk specs do not require scenarios. Details: `skills/sdd-planner/references/bdd-lite.md`.

## Scripts

| Script | Use |
|---|---|
| `scaffold.js` | Creates a `feature` or `bugfix` spec from templates and updates `specs/features.yaml`. |
| `validate-spec.js` | Validates artifacts/references (including REQ→task, task fields, phase/risk and BDD-lite); `--strict` promotes warnings to errors. |
| `compute-waves.js` | Groups tasks by dependencies and detects cycles, missing dependencies, duplicate IDs, self-dependencies and file conflicts in the same wave. |
| `sync-state.js` | Produces a dry-run report by default; `--write` applies derived fields to state and index. |

Scripts use Node.js without external dependencies and live in `skills/sdd-planner/scripts/`.

## Hooks and security

- `SessionStart` summarizes the index and in-progress specs in session context; it does not change files.
- `Stop` reminds users to sync state when it detects divergence between completed tasks and phase; it does not change files.
- `PreToolUse` runs `guard-planning.js` before `Edit`/`Write`. The guard is **opt-in**: it restricts edits to code files outside `specs/` only when the project contains `specs/.sdd-guard-enabled` and a spec is in `requirements`/`design` with no spec in `tasks`/`executing`. Without the marker, edits are allowed.
- Hooks make no network calls. The guard is the only mechanism that can deny an edit, and only under the opt-in conditions above.
- Business Discovery Panel agents have read-only tools (`Read`, `Grep`, `Glob`); they do not edit files. Plugin subagents do not configure hooks, MCP servers or permission modes in their own frontmatter.

## Development and validation

```bash
npm test
node skills/sdd-planner/scripts/validate-spec.js skills/sdd-planner/examples/mini-feature
```

`npm test` covers wave calculation, spec validation, scaffolding, synchronization, eval schema and the gold example. CI in `.github/workflows/ci.yml` runs the suite and checks plugin JSON manifests on pushes and pull requests.

Cases in `skills/sdd-planner/evals/cases.json` describe behavioral scenarios; local tests validate their schema but do not automatically assess model behavior. Run those cases with the target model/harness for behavioral evaluation.

## Recent changes and known limitations

The v3.1 changes extend the v3 deterministic scripts, optional BDD-lite, progressive skill routing, Claude Code commands/hooks and CI with an optional business-discovery panel and English-maintained plugin content.

- The checkout has no `.git`, so commits/diffs could not be compared. The prior v3 analysis was based on `CHANGELOG.md`, the completed spec and current files.
- No `marketplace.json` catalog or marketplace publication/installation is configured in this checkout.
- Behavioral eval cases do not have automated model execution configured.
- CI uses Node.js 22, but `package.json` does not declare a minimum Node.js version.
- Existing Portuguese consumer specs remain readable; plugin-owned docs/prompts and the bundled example are maintained in English. Stable machine-readable keys, command names, paths and parser-compatible legacy field labels remain unchanged for compatibility.

See `CHANGELOG.md` for the declared version history.
