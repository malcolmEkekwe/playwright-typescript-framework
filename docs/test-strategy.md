# Risk-based test strategy

## Release objective

Catch incorrect pricing, inaccessible critical workflows, authorization failures and order anomalies before a release is approved. Prefer deterministic service checks for detailed business rules and a focused UI suite for observable customer workflows.

| Risk                                                  | Impact | Likelihood | Priority | Primary evidence                |
| ----------------------------------------------------- | ------ | ---------- | -------- | ------------------------------- |
| Incorrect cart or checkout charges                    | High   | Medium     | P0       | API-08–11, CART-02–04, CHECK-01 |
| Invalid or cross-session order access                 | High   | Medium     | P0       | API-02, 14; AUTH-02–03          |
| Duplicate or lost order                               | High   | Medium     | P0       | API-12, 13, 15; CHECK-01–02     |
| Invalid quantity accepted                             | Medium | High       | P1       | API-03–07, CART-01–02           |
| Session cannot complete purchase after authentication | High   | Medium     | P0       | AUTH-01, CART-05, CHECK-01      |
| Inaccessible or unusable primary controls             | High   | Medium     | P0       | A11Y-01–02, RESP-01             |

Risk priorities are based on the business rules of the controlled e-commerce application.

## Layers and techniques

1. API: boundary value analysis, equivalence partitioning, negative input, authorization, state transitions and concurrent submissions.
2. UI: end-to-end workflow, semantic role/label locators, asynchronous UI assertions, independent sessions and explicit customer-visible outcomes.
3. Accessibility: axe rules tagged WCAG 2.0 and 2.1 level A/AA, attached per run.
4. Responsive: mobile viewport emulation and an overflow check.

## Execution policy

- Pull request and push: strict type checks, lint, formatting, API and browser matrix.
- Smoke subset: targeted local runs using the @smoke tag.
- Browser artifacts: trace, screenshot and video on failure; JSON, JUnit and HTML for each job.
- No automatic retries; a flaky or failed test is not equivalent to a pass. Reproduce with the same fixture, inspect trace, isolate root cause, and document before any quarantine.
- Negative control: one intentional shipping-boundary mutation must produce the named assertion failure; unrelated errors do not count as successful detection.

## Release criteria

- All required static checks and configured CI matrix jobs pass.
- No unexpected failures, no hidden retries, no ignored P0 test failures.
- Any intentional negative-control run detects only its expected defect.
- Review the risk matrix and traceability evidence as part of the release recommendation.

## Defect triage workflow

Verify environment and fixture, reproduce, classify as product/test/infrastructure, attach evidence, assess business impact and likelihood, assign ownership, retest fix and run the affected regression scope.

## Test environment

The framework runs against a controlled application with seeded identities, deterministic inventory and isolated in-memory session state. Its browser matrix exercises desktop Chromium, Firefox and WebKit plus an emulated Pixel viewport.
