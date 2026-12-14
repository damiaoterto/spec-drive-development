---
description: Diagnose and fix a bug with a bugfix spec (RCA and regression test first)
argument-hint: "<bug description>"
---

Use the `sdd-planner` skill's **Bugfix** variant: create `specs/<bug-name>/bugfix.md`
with current vs. expected vs. unchanged behavior and a root cause analysis; fix the
cause once at the source (no symptom patches); include a regression test in Wave 1
that fails before the fix and passes after.

Bug report: $ARGUMENTS
