# Northstar Supply | Quality Engineering

**Malcolm Ekekwe · QA Automation Engineering portfolio**

A reproducible, risk-based test automation project for a controlled e-commerce service. It demonstrates how to make a release decision using trustworthy evidence — not just how to automate browser clicks.

**TypeScript · Playwright · API contracts · Accessibility · CI/CD**

> Northstar Supply is an original, local demonstration application. It is not a live retailer, a client project, or a payment processor.

![Northstar Supply demonstration storefront](evidence/storefront.png)

## What this project demonstrates

| Engineering capability | Evidence                                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------------ |
| Test architecture      | Typed API client, fixture composition, page objects, independent data and runtime schemas  |
| Risk-based design      | Pricing, inventory, authorization, checkout and session isolation                          |
| UI automation          | Locator-first, web-first assertions, no fixed sleeps, desktop and mobile projects          |
| Service validation     | Response contracts, state transitions, concurrency and negative cases                      |
| Accessibility          | Automated axe-core WCAG A/AA checks with attached findings                                 |
| Delivery               | Reproducible dependencies, GitHub Actions matrix, failure artifacts and a negative control |

## Quick start

Requires Node.js 24 and npm. Linux users may need browser system dependencies.

```sh
npm ci
npx playwright install --with-deps
npm run check
npm test
npm run report
```

On Windows or macOS, use `npx playwright install` if system-dependency installation is unnecessary. Tests automatically start and stop the local application. To inspect the demo manually, run `npm start` and open http://127.0.0.1:4173.

Demo login: `shopper@example.test` / `DemoPass!24` (synthetic credentials; do not reuse real passwords).

| Command                                | Purpose                                           |
| -------------------------------------- | ------------------------------------------------- |
| `npm run test:api`                     | Service contracts and business rules (no browser) |
| `npm run test:ui`                      | Desktop Chromium                                  |
| `npm run test:smoke`                   | Designated critical-path subset                   |
| `npm run test:cross-browser`           | Desktop Chromium, Firefox and WebKit              |
| `npx playwright test --project=mobile` | Emulated mobile Chromium                          |
| `npm run test:repeat`                  | Chromium + API, three repetitions each            |
| `npm run verify:defect`                | Detect a deliberately seeded shipping defect      |
| `npm run check`                        | Strict TS checks, ESLint and formatting           |
| `npm run evidence`                     | Summarize a real test run from its JSON report    |

## Architecture

```mermaid
flowchart LR
  subgraph Tests["Playwright test suites"]
    UI["UI journeys"]
    API["API checks"]
    A11Y["Accessibility"]
  end
  UI --> Fixtures["Typed fixtures"]
  A11Y --> Fixtures
  Fixtures --> Pages["Page objects"]
  Fixtures --> Client["API client + Zod contracts"]
  API --> Client
  Pages --> Browser["Browser context"]
  Browser --> App["Local Northstar application"]
  Client --> App
  App --> State["Isolated in-memory session state"]
  UI --> Reports["HTML / JUnit / JSON"]
  API --> Reports
  A11Y --> Reports
  Reports --> CI["GitHub Actions artifacts"]
```

```text
app/                    Original test application and business rules
tests/
  api/                  Service-level tests
  ui/                   Browser, accessibility and responsive tests
  fixtures/             Test-scoped fixtures and API-authenticated setup
  pages/                Locators and UI interactions
  support/              Typed API client, schemas and independent test data
docs/                   Requirements, test strategy, risk matrix and sample defect
evidence/               Real run summaries and negative-control evidence
scripts/                Evidence generation and mutation verification
.github/workflows/      Quality gate pipeline
```

### Quality decisions

- Test isolation is per test, not per suite: API requests have independent cookie jars; browser contexts receive their own session.
- Sign-in is exercised as a UI feature, but non-authentication scenarios use API setup for speed and smaller failure surfaces.
- API tests own most business rule combinations. UI tests cover user-facing behavior and an end-to-end order with API verification.
- Prices are asserted independently in integer cents; the tests do not import application pricing helpers.
- Retries are intentionally disabled to make instability visible. Failure traces, screenshots and video are retained.
- The CI matrix is independent per engine so failures are attributable. Published reports can be downloaded as artifacts.

## Documentation and evidence

### Local verification — 18 December 2026

| Check                           | Result                                                            |
| ------------------------------- | ----------------------------------------------------------------- |
| TypeScript strict type checking | Pass                                                              |
| ESLint + Prettier               | Pass                                                              |
| API                             | 15/15 passed                                                      |
| Chromium desktop                | 13/13 passed                                                      |
| Firefox desktop                 | 13/13 passed                                                      |
| Emulated mobile Chromium        | 1/1 passed                                                        |
| Intentional defect detection    | Verified                                                          |
| WebKit                          | Not verified locally (missing system libraries; configured in CI) |

![Playwright HTML report from the verified execution](evidence/report-preview.png)

The verified run used Playwright 1.66.1, an alternate local Chromium 158 build (the normal Chromium download was unavailable), and Playwright-managed Firefox. It contains 28 unique scenarios and 42 executions across the four available projects. The shipped default configuration uses Playwright-managed browsers. No GitHub-hosted result is claimed.

- [Requirements and business rules](docs/requirements.md)
- [Risk-based test strategy and release criteria](docs/test-strategy.md)
- [Requirements-to-test traceability](docs/traceability.md)
- [Seeded defect report](docs/seeded-defect.md)
- [Verified execution summary](evidence/verified-run.json)
- [Raw JSON test results](evidence/results.json) and [JUnit XML](evidence/junit.xml)
- [Three-run reliability evidence](evidence/repeat-run.json)
- [Playwright HTML report](evidence/report/index.html) (open the extracted local report)
- [Cart and pricing screenshot](evidence/cart.png)
- [Framework walkthrough and practice tasks](docs/walkthrough.md)
- [Seeded defect evidence](evidence/seeded-defect.json)

The execution summary reflects the actual local run, not a claim that GitHub Actions has already executed. GitHub-hosted CI starts after this repository is pushed to GitHub.

## Limitations and next steps

This application intentionally uses one synthetic account, per-session carts and orders, fixed product stock, and in-memory state. It does not represent a production identity provider, inventory reservation system, database or payment integration. The order concurrency check is limited to one application process. Axe scans do not prove WCAG conformance or replace manual assistive-technology evaluation; authorization checks are not a complete security assessment.

Future extensions: database-backed transaction tests, a production-like identity service, dedicated load testing and a combined release gate (separate portfolio projects).
