# Requirement traceability

| Requirement | Tests                                              | Technique                                             |
| ----------- | -------------------------------------------------- | ----------------------------------------------------- |
| R01         | AUTH-01, AUTH-02, AUTH-03                          | Positive/negative login and invalidation              |
| R02         | API-01, API-07, CART-01                            | Contract, seeded values and stock boundary            |
| R03         | API-03, API-04, API-05, API-06, API-07, CART-02    | Equivalence partition, boundary, state                |
| R04         | API-08, API-09, API-10, CART-02, CART-03, CHECK-01 | Pricing, inclusive threshold and independent oracle   |
| R05         | API-10, CART-03, CART-04                           | Positive and negative promo                           |
| R06         | API-11, API-12, API-13, CHECK-01, CHECK-02         | Server authority, missing inputs and empty cart       |
| R07         | API-12, API-15, CHECK-01                           | State transition, persistence and concurrent requests |
| R08         | API-02, API-14, AUTH-03, CART-05                   | Anonymous/cross-session isolation and refresh         |
| R09         | A11Y-01, A11Y-02                                   | Automated accessibility rule evaluation               |
| R10         | RESP-01                                            | Responsive layout + interaction                       |

## Review and execution evidence

Each of the ten requirement IDs maps to at least one executable scenario. The [manual test design specifications](manual-test-design.md) record critical customer workflows, preconditions and independent expected outcomes, alongside corresponding automated test IDs.

The [hosted CI execution](https://github.com/malcolmEkekwe/playwright-typescript-framework/actions/runs/50222242508) passed all 55 executions across API, desktop browser and mobile projects. Requirement-to-scenario traceability documents coverage of specified business rules; it is distinct from code/branch coverage.
