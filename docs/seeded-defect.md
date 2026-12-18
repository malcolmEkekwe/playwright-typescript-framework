# NS-001 — Shipping fee at the inclusive threshold

| Field              | Detail                                                                                  |
| ------------------ | --------------------------------------------------------------------------------------- |
| Identifier         | NS-001                                                                                  |
| Classification     | Intentional negative control                                                            |
| Requirement / test | R04 / API-09                                                                            |
| Severity           | High — incorrect checkout charge                                                        |
| Priority           | P0 — financial correctness                                                              |
| Environment        | Northstar controlled test service; isolated session; shipping-boundary mutation enabled |
| Status             | Detection verified; normal baseline passes                                              |

## Preconditions and test data

- Synthetic shopper session.
- Transit Backpack: $75; Trail Bottle: $25.
- No promotion applied.
- Shipping is free for a subtotal greater than or equal to $100.

## Steps to reproduce

1. From the repository root, run `npm ci`.
2. Run `npm run verify:defect`.
3. The verification config starts the controlled service with `DEMO_DEFECT=shipping-boundary`.
4. API-09 authenticates and adds one Transit Backpack and one Trail Bottle.
5. Observe the assertion on the shipping amount at the exact threshold.

## Expected vs actual

| Field     | Expected baseline           | Observed seeded behavior              |
| --------- | --------------------------- | ------------------------------------- |
| Subtotal  | $100                        | $100                                  |
| Shipping  | $0 (0 cents)                | $6 (600 cents)                        |
| Assertion | Matches inclusive threshold | Fails with received 600 vs expected 0 |

**Impact:** Customers purchasing exactly $100 of eligible goods would be charged a shipping fee incorrectly. Financial accuracy warrants P0 priority.

**Cause:** The deliberately enabled mutation changes the threshold comparison from greater-than-or-equal to strict greater-than.

**Evidence:** [Captured negative-control assertion](../evidence/seeded-defect.json); [hosted CI run](https://github.com/malcolmEkekwe/playwright-typescript-framework/actions/runs/50222242508).

## Regression acceptance and verification

The normal implementation uses the inclusive threshold; API-09 passed in the hosted API suite. The separate negative-control job succeeded only by detecting the named assertion failure with expected 0 cents and received 600 cents. Failure for an unrelated reason does not satisfy the negative-control verifier.
