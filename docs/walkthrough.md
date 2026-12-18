# Framework walkthrough

This guide is for the portfolio owner to understand, demonstrate, and extend the repository. It is not a script claiming that the project is commercial employment.

## Five-minute demonstration

1. Start the demo, sign in, add the backpack and bottle, apply NORTH10, and explain the free-shipping threshold.
2. Open `tests/ui/checkout.spec.ts`: show the customer-facing workflow and API verification of the persisted order.
3. Open `tests/support/contracts.ts` and `tests/support/commerce-client.ts`: explain runtime schema validation versus TypeScript's compile-time guarantees.
4. Open `tests/fixtures/commerce.fixture.ts`: show why API setup speeds the UI tests without sharing sessions.
5. Run `npm run verify:defect` and explain the specific pricing assertion that catches the defect. Show the actual captured evidence and distinguish it from real product defects.
6. Show the CI workflow, static checks, test strategy and traceability.
7. State the sandbox and browser-validation limitations candidly.

## Design decisions to understand

| Question                                         | Reasoning                                                                                                                                                |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Why not test everything through a browser?       | API checks cover many rules faster and isolate failures; UI is reserved for customer journeys and presentation.                                          |
| Why validate response schemas at runtime?        | TypeScript annotations do not validate network responses. Zod checks the actual payload.                                                                 |
| Why API-based authentication for most UI tests?  | Avoid exercising sign-in repeatedly while maintaining a fresh, independent browser session for every test.                                               |
| Why not reuse a global authenticated state file? | The sandbox stores the cart in a server session; shared session state could make tests race or leak data.                                                |
| Why no retries?                                  | To observe instability instead of masking it. Investigate failures using the captured trace; retry policy is a project-specific decision.                |
| Why independent expected prices?                 | Reusing production calculations would make the tests susceptible to reproducing the same defect.                                                         |
| Does this prove security or WCAG compliance?     | No. It provides scoped authorization and automated accessibility evidence only.                                                                          |
| How would this scale?                            | Add DB-backed fixture/cleanup strategies, reliable test-data APIs, service virtualization where appropriate, and targeted CI sharding based on duration. |

## Practice before interviews

- Add a negative API test that validates a malformed JSON response is rejected by the server.
- Extend the coupon tests to prove a rejected replacement preserves an already-applied discount.
- Add an explicit keyboard-only sign-in test.
- Run a focused scenario inside the Playwright UI runner: `npx playwright test --ui`.
- Introduce a different intentional mutation, write the smallest independent test that detects it, and then revert it.

Be prepared to explain the structure, modify a test live, and interpret a failed trace. Only represent this as a personal demonstration project, not professional experience or a production system.
