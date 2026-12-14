---
description: Plan a feature with lean SDD (requirements, design, tasks with approval gates)
argument-hint: "<feature description>"
---

Use the `sdd-planner` skill (via the Skill tool) to plan a feature in three phases:
requirements (EARS), design (shortest working diff and zero-rework impact radius),
and tasks grouped by waves. If the request contains ambiguous, high-impact, or
multi-stakeholder business rules, offer to run the optional business-discovery
panel first (see the skill's business-discovery reference). Respect the approval
gates between phases: stop and ask the user to review after each phase unless
they asked for a quick spec.

Feature request: $ARGUMENTS
