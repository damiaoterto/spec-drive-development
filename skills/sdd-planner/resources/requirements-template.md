# Requirements: <feature-name>

## 1. User Stories
- **US1:** As a <user type>, I want <capability> so that <business benefit>.

## 2. Acceptance Criteria (EARS)
Use the pattern: `WHEN [condition/event] THE SYSTEM SHALL [outcome/behavior]`

- **REQ-1:** WHEN <the user does X>, THE SYSTEM SHALL <respond Y>.
- **REQ-2:** WHEN <error Z or invalid input occurs>, THE SYSTEM SHALL <handle it with W>.

### Behavior examples (BDD-lite, optional)
> Use only when examples help clarify ambiguous rules, stateful flows, permissions, money or integrations. Do not restate the requirement; record examples that reveal relevant outcomes and boundaries. By default, at most one main scenario and one exception scenario per requirement.

- **REQ-1 — Scenario: <observable outcome>**
  - **Given** <relevant initial context>
  - **When** <action or event>
  - **Then** <observable business outcome>

## 3. Non-Functional Requirements and Constraints
- **Risk profile:** <low | medium | high> — <short rationale>
- **BDD-lite:** <not applicable | applicable; requirements/scenarios: ...>
- **Additional constraints:** <compatibility, rollout, privacy, availability, etc.>
- **Performance:** Latency, throughput, memory limits or payload size.
- **Security:** Authentication, authorization, sanitization and privacy.
