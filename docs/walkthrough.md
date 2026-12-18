# Framework design walkthrough

The Northstar Supply framework combines service-level checks, customer-facing browser journeys, contract validation and automated accessibility checks against a controlled e-commerce application.

## Demonstrated workflows

1. **Pricing and promotions:** sign in, add the backpack and bottle to a cart, apply NORTH10, and verify the free-shipping threshold.
2. **Checkout:** `tests/ui/checkout.spec.ts` exercises the customer journey and verifies persisted order state through the API.
3. **API contracts:** `tests/support/contracts.ts` and `tests/support/commerce-client.ts` combine strict TypeScript types with runtime response validation.
4. **Session isolation:** `tests/fixtures/commerce.fixture.ts` uses independent browser contexts and API-based authentication for efficient setup.
5. **Defect detection:** `npm run verify:defect` introduces a controlled shipping-boundary mutation and verifies the specific pricing assertion.
6. **Release evidence:** the GitHub Actions matrix collects test reports and runs static checks alongside API and browser execution.

## Engineering decisions

| Design decision             | Engineering rationale                                                                 |
| --------------------------- | ------------------------------------------------------------------------------------- |
| Layered API and UI coverage | API checks isolate business rules; UI checks exercise observable customer journeys.   |
| Runtime schema validation   | Zod verifies network payloads while TypeScript protects compile-time contracts.       |
| API-authenticated fixtures  | Efficient setup with independent customer sessions per test.                          |
| Test-scoped state           | Isolated cookie jars and browser contexts avoid cross-test state leakage.             |
| Retries disabled            | Failures remain observable; traces, screenshots and videos support diagnosis.         |
| Independent pricing oracles | Expected totals are calculated independently of application pricing helpers.          |
| Scoped authorization checks | Anonymous requests and cross-session order access are tested against specified rules. |
| Automated accessibility     | axe-core checks the configured WCAG A/AA rules on critical pages.                     |
| Cross-browser matrix        | Independent Chromium, Firefox, WebKit and mobile jobs make failures attributable.     |

## Verified execution

The hosted CI matrix completed all 55 test executions and all seven jobs successfully. The three-run reliability check completed 84 executions without retries. The intentional defect detector confirmed the expected failure for its seeded pricing mutation.

[View the GitHub Actions run](https://github.com/malcolmEkekwe/playwright-typescript-framework/actions/runs/50222242508).
