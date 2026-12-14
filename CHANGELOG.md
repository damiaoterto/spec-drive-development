# Changelog

All notable changes to this plugin are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project uses semantic versioning.

## [3.1.0] - 2026-12-14

### Added

- Optional **Business Discovery Panel**: plugin subagents (`domain-expert`, `operations-support`, `risk-compliance`, `customer-advocate`, `critical-reviewer`, `systems-architect`) investigate ambiguous or high-impact business rules, and the primary agent synthesizes evidence, disagreements and open decisions. The `/sdd-discover` command and `references/business-discovery-panel.md` document invocation, format, fallback and safety boundaries.
- Plugin `agents/` definitions are read-only (no `Edit`/`Write`) and advisory only; no business decision is made by agent consensus or vote.

### Changed

- Plugin and bundled skill documentation, prompts, templates, example spec and user-facing script/hook messages are now maintained in English. Stable identifiers, command names, paths, schema keys and parser-accepted legacy field labels remain unchanged.
- `SKILL.md` and `rules/AGENTS.md` document the optional discovery panel and its fallback behavior.
- `plugin.json` and `.claude-plugin/plugin.json` updated to `3.1.0` with business-discovery descriptions and keywords.

### Compatibility

- Existing Portuguese consumer specs remain readable because scripts accept both Portuguese and English field labels.
- No runtime dependency was added.

## [3.0.0] - 2026-12-13

### Added

- `sdd-planner` skill refactored as a lean router with progressive per-phase references, project-type profiles and review/audit/archive modes.
- Optional BDD-lite without Cucumber, with risk/ambiguity triggers, REQ → scenario → test traceability and validation by `validate-spec.js`.
- `scaffold.js`, `validate-spec.js`, `sync-state.js` scripts and dedicated tests; `npm test` command.
- Complete gold example for CSV export and behavioral cases in `evals/cases.json`.
- Claude Code manifest and commands, session/stop hooks and opt-in planning guard.
- GitHub CI to run the suite.
- Templates with risk, observability, security/privacy, rollout and rollback.

### Changed

- `compute-waves.js` now distinguishes cycles, missing dependencies, duplicate IDs, self-dependencies and file conflicts in the same wave.
- Templates and state index now record `risk`, `bdd_lite` and script-derivable synchronization.
- `rules/AGENTS.md` was reduced to a pointer to the canonical reference, reducing duplication between Antigravity and Claude Code.

## [2.2.0]

- Previous version: lean planning, waves, templates and the wave script.
