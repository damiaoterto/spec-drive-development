# Implementation Tasks: Export CSV report

Status: planning

### Wave 1

- [ ] Task 1.1: Serialize filtered report as CSV
  - **Linked requirements:** REQ-1, REQ-2
  - **Files:** `src/reports/export-csv.ts`, `src/reports/export-csv.spec.ts`
  - **Reuse / Shortest Diff:** report service, filters, and CSV helper/dialect already used by the project.
  - **What to change:** serialize headers and rows from the already-filtered result, including headers-only output when there are no records.
  - **Acceptance scenario:** N/A — BDD-lite not applicable; covered by the task tests.
  - **Expected code:**
    ```ts
    export function toCsv(report: ReportResult): string
    ```
  - **Rework Prevention:** keep the current report service contract; do not add hidden fields to the export.
  - **Validation:** `npm test -- src/reports/export-csv.spec.ts`

### Wave 2

- [ ] Task 1.2: Add download action to the report screen
  - **Linked requirements:** REQ-1
  - **Depends on:** Task 1.1
  - **Files:** `src/reports/ReportView.tsx`
  - **Reuse / Shortest Diff:** button/menu and download mechanism already used on the screen.
  - **What to change:** make the export available using the current filter and result.
  - **Acceptance scenario:** N/A — BDD-lite not applicable.
  - **Expected code:**
    ```tsx
    <Button onClick={downloadCsv}>Export CSV</Button>
    ```
  - **Rework Prevention:** do not change filters, permissions or public URL; reuse existing hooks and screen tests.
  - **Validation:** `npm test -- src/reports/ReportView.spec.tsx`
