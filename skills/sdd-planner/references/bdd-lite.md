# BDD-lite (optional BDD, no Cucumber)

## What BDD means in this plugin

BDD is described in the article as a TDD-based evolution for aligning business, quality and development through ubiquitous language and observable behavior. This implementation uses only that conceptual core: concrete behavior examples, acceptance criteria and collaborative ambiguity discovery. It does **not** introduce Cucumber, `.feature` files, step definitions or an additional runner.

Conceptual reference consulted: Rachel Oliveira, “Um guia básico sobre BDD (Behavior-Driven Development)”, Medium, 17 jun. 2022. https://medium.com/@racheloliveira07/um-guia-básico-sobre-bdd-behavior-driven-development-942e0b586e04

In practice:

- **EARS** states the normative rule.
- **BDD-lite** shows one or a few examples that make the rule testable.
- **Test** proves the example in the framework the project already uses.

## When to use

Use when at least one of these factors is present:

- ambiguous, combinatorial or interpretation-sensitive rule;
- money, payment, price, discount, tax or credit;
- state machine or relevant transitions;
- authentication, authorization or access segregation;
- integration with an external system, queue, webhook or contract;
- legacy behavior that must be preserved exactly;
- `high` risk in the design.

Do not use by default for behavior-preserving refactoring, trivial CRUD, configuration, infrastructure, spikes or purely visual tweaks.

## Minimal format

Place the scenario right after the corresponding requirement:

```md
- **REQ-1:** WHEN a payment is approved, THE SYSTEM SHALL release the order.

  - **Scenario — order released after approved payment**
    - **Given** an order in state `awaiting_payment`
    - **When** the corresponding payment is approved
    - **Then** the order enters `released`
    - **And** no duplicate charge is created
```

Do not duplicate the requirement word for word. The scenario should add context, a boundary or an observable outcome that EARS did not make clear enough.

## Anti-bureaucracy limits

- In general, at most **one main scenario and one exception scenario** per requirement.
- For systematic variations, prefer a small examples table over several repeated scenarios.
- Describe business behavior, not implementation: avoid mocks, classes, UI selectors and internal calls.
- Every relevant scenario must become a test in the existing framework. Without a test, it is empty documentation.
- If an example reveals a new rule, create or revise a `REQ-N`; do not hide the rule only in the scenario.
- Do not turn every requirement into a scenario. A scenario is a useful exception, not a standard ceremony.

## How to link the scenario to the task

In the task that implements the behavior, fill in:

```md
- **Acceptance scenario:** REQ-1 — order released after approved payment -> `tests/orders/payment-approved.spec.ts`
```

When present, the test name should express the behavior. Example:

```ts
test('given an order awaiting payment, when payment is approved, then the order is released', () => {})
```

For suites that use technical descriptions, link the scenario to the task's validation command and record the test file/name in the `Acceptance scenario` field.

## Validation

`validate-spec.js` treats BDD-lite as optional:

- in a normal spec, missing scenarios do not cause errors;
- in a spec with `risk: "high"` in `state.lock.yaml`, a REQ without a `Cenário`/`Scenario` produces a warning;
- with `--strict`, these warnings become errors;
- if a task declares `Acceptance scenario`, the validator requires non-empty content and a `REQ-N` reference.
