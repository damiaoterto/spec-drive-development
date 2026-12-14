# Technical Design: <feature-name>

## 1. Architecture and Components
Overview of the affected modules and their responsibilities.

```mermaid
flowchart TD
    Client[Client / Interface] --> Controller[Controller / Route]
    Controller --> Service[Domain Service]
    Service --> Repo[Repository / DB]
```

## 2. Data Contracts and Interfaces
- TypeScript interfaces / data models / validation schemas:
```typescript
// Interfaces, DTOs and entities
```

## 3. Smallest-diff analysis and lean decision (Shortest Working Diff)
Assess alternatives for implementing with the least code and maximum robustness:

| Approach | Lines / complexity | New dependencies | Pros / cons |
| :--- | :--- | :--- | :--- |
| **Option A (Lean / Recommended)** | Minimum (reuse existing helpers / native) | None | Smallest maintenance surface, zero boilerplate. |
| **Option B (More complex)** | High (new layers / wrappers) | Possible | Over-engineering, code for a future nobody asked for. |

**Rationale for the choice:**
Succinct explanation of why Option A meets all requirements with the lowest maintenance cost and zero avoidable rework.

## 4. Impact radius and rework prevention (Zero-Rework Analysis)
Map the affected points before coding starts:
- **Affected callers:** Who consumes the changed methods or files?
- **Contracts and schemas:** Does any API payload, database migration or data model break with the change?
- **Fixtures and tests:** Which existing tests must be adapted so the suite does not break?
- **Side-effect prevention:** How does the change guarantee no neighboring behavior is degraded?

## 5. Test strategy
- Unit tests for pure logic.
- Integration tests for persistence/external APIs.
- **BDD-lite:** <not applicable | scenarios and corresponding tests>. Record only when risk or ambiguity justifies behavior examples.

## 6. Risk, observability, security and rollback
- **Risk level:** <low | medium | high> — <reason>
- **Observability:** logs, metrics, alerts or audit trail needed to operate the change:
- **Security and privacy:** authentication/authorization, input validation, sensitive data, secrets and retention:
- **Rollout:** <direct release | gradual | feature flag | maintenance window | not applicable>:
- **Rollback:** how to revert code, configuration and data without leaving the system inconsistent:
