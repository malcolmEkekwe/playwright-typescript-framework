# Demonstration defect: shipping fee at the inclusive threshold

| Field           | Detail                                                                       |
| --------------- | ---------------------------------------------------------------------------- |
| Identifier      | NS-001                                                                       |
| Classification  | Intentional negative control, not a discovered production incident           |
| Severity        | Major (theoretical incorrect charge at checkout)                             |
| Priority        | P0 pricing risk in the sandbox                                               |
| Environment     | Local Northstar sandbox, isolated test session                               |
| Requirement     | R04                                                                          |
| Regression test | API-09                                                                       |
| Status          | Correct normal implementation; opt-in defect used to verify test sensitivity |

## Reproduction

1. From the repository root run `npm ci`.
2. Run `npm run verify:defect`.
3. The script starts the sandbox with `DEMO_DEFECT=shipping-boundary`.
4. Sign in through the API and add one Transit Backpack ($75) and one Trail Bottle ($25).
5. Evaluate the returned shipping and order total.

**Expected:** Shipping is $0, total is $100.

**Seeded actual:** Shipping is $6 because the mutation changes the inclusive comparison to a strict greater-than comparison. The test fails on the shipping assertion.

**Impact:** Users at precisely the free-shipping threshold would be overcharged.

**Verification:** The verifier succeeds only if the targeted test alone fails with the expected shipping assertion. It records that real result in `evidence/seeded-defect.json`. The normal suite runs without the mutation enabled.
