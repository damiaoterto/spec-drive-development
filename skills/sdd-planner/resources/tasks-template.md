# Implementation Tasks: <feature-name>

Status: in_progress

<!-- Tasks are organized into Waves by dependency. Tasks in the same wave can run in parallel. -->

### Wave 1 (Foundation / No Dependencies)

- [ ] Task 1.1: <Task Name>
  - **Linked requirements:** REQ-1
  - **Files:** `<path/to/file>`
  - **Reuse / Shortest Diff:** <existing helpers, utility methods or native resources leveraged>
  - **What to change:** <Succinct description of the rule/structure>
  - **Acceptance scenario:** <optional; required for tasks implementing BDD-lite scenarios>
  - **Expected code:**
    ```<lang>
    // Snippet, function signature or model
    ```
  - **Rework Prevention:** <callers, fixtures or exports updated in the same step>
  - **Validation:** `<test, lint or verification command>`

### Wave 2 (Business Logic / Depends on Wave 1)

- [ ] Task 2.1: <Task Name>
  - **Linked requirements:** REQ-1, REQ-2
  - **Depends on:** Task 1.1
  - **Files:** `<path/to/file>`
  - **Reuse / Shortest Diff:** <existing helpers, utility methods or native resources leveraged>
  - **What to change:** <Succinct description of the rule/structure>
  - **Acceptance scenario:** <optional; required for tasks implementing BDD-lite scenarios>
  - **Expected code:**
    ```<lang>
    // Snippet, function signature or implementation
    ```
  - **Rework Prevention:** <callers, fixtures or exports updated in the same step>
  - **Validation:** `<test, lint or verification command>`
