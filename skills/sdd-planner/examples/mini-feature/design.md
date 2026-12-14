# Technical Design: Export CSV report

## 1. Architecture and components

```mermaid
flowchart LR
    Analyst[Analyst] --> ReportView[Report screen]
    ReportView --> ExportButton[Export button]
    ExportButton --> ExistingReportService[Existing report service]
```

Reuse the existing report service, filters, permission and authorization. No new backend, queue, storage or format.

## 2. Contracts and interfaces

The download uses the same filtered dataset returned by the screen and `text/csv; charset=utf-8` content. The default HTTP filename must be stable and contain no personal data. No public contract changes.

## 3. Smallest viable diff

| Alternative | Lines/complexity | New dependencies | Assessment |
|---|---|---:|---|
| Serialize the current result with the existing CSV helper | Minimum | None | Smallest diff and surface; preferred. |
| Create an export endpoint/service | High | Possible | More surface, incompatibility and duplicated permissions; not justified. |

## 4. Impact radius

- Button/exporter only on the corresponding report screen.
- Selector/headers only for data already visible.
- Existing fixtures must cover empty report and report with accents.
- No service caller, payload, schema, migration or external event changes.

## 5. Tests

- Unit tests for serializing headers and rows, including zero records.
- Existing integration/functional test for applying the current filter and downloading the CSV.
- Tests written in the framework already present in the project, without BDD-lite.

## 6. Risk, security and rollback

- **Risk:** low, because the change is read-only and does not persist data.
- **Security:** current permissions; the CSV must not contain columns outside the visible result.
- **Observability:** reuse existing download logs, if any; do not create a new metric without need.
- **Rollback:** remove the export action; no data needs migration or restoration.
