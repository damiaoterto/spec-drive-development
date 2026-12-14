# Requirements: Export CSV report

## Scope
Allow an analyst to export the current filtered report as CSV. Out of scope: scheduled exports and XLSX/PDF formats.

## User story
- **US1:** As an analyst, I want to export the filtered report so I can analyze the data in a spreadsheet.

## Acceptance criteria
- **REQ-1:** WHEN the user requests an export of a filtered report THE SYSTEM SHALL produce a CSV with the columns and rows visible in the filtered result.
- **REQ-2:** WHEN the filter returns zero records THE SYSTEM SHALL produce a valid CSV containing headers and no data rows.

## Behavior examples (BDD-lite, optional)
Not applicable: direct requirements without an ambiguous state/boundary rule. Existing export tests will cover headers and filters.

## Non-functional requirements and constraints
- **Risk profile:** low — local export, no persisted data changes.
- **BDD-lite:** not applicable.
- **Additional constraints:** no hidden columns; follow existing permissions; do not introduce a new dependency.
- **Performance:** use the existing synchronous operation for current volume; investigate asynchronous processing only if measurements show a real limit.
- **Security:** use the report's existing authorization; do not include hidden or out-of-scope columns.
