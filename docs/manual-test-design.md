# Manual test design and automation traceability

The manual test specifications below define customer outcomes and test data independently of implementation. Each specification is linked to the automated checks that verify its business risk. The controlled catalogue and synthetic credentials make the steps repeatable.

## Test case specifications

| ID    | Requirement / risk              | Preconditions                      | Steps                                                                                         | Expected result                                                        | Automated evidence         |
| ----- | ------------------------------- | ---------------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | -------------------------- |
| MD-01 | R01 / P0 authentication         | Signed out                         | Enter an incorrect password for the demo email; submit; then sign in with correct credentials | Invalid login shows error; valid login opens catalogue with empty cart | AUTH-01, AUTH-02           |
| MD-02 | R02–03 / P1 stock               | Signed in; Trail Bottle quantity 5 | Open cart; inspect quantity increment; return to catalogue and attempt another unit           | Cart increment disabled; excess unit rejected; quantity remains 5      | API-03–07, CART-01         |
| MD-03 | R04 / P0 undercharge/overcharge | Signed in; empty cart, no promo    | Add $75 backpack; view cart; add $25 bottle; view cart                                        | At $75, shipping $6 and total $81; at $100, shipping $0 and total $100 | API-08, API-09, CART-03    |
| MD-04 | R05 / P1 promo input            | $100 basket                        | Apply NORTH10; inspect totals                                                                 | $10 discount; $0 shipping; $90 total                                   | API-10, CART-03            |
| MD-05 | R06–07 / P0 checkout            | Signed in; nonempty cart           | Open checkout; leave postal blank; submit; complete postal and submit                         | Missing field blocks order; valid fields confirm order; cart clears    | API-13, CHECK-01, CHECK-02 |
| MD-06 | R08 / P0 state isolation        | Session A has one product          | Open an independent browser context; sign in to B; compare cart states                        | B starts empty while A keeps its own cart                              | API-14, CART-05            |

## Design techniques

| Technique                | Example                                                                                                       | Test oracle                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Equivalence partitioning | Correct vs incorrect credentials; accepted vs invalid coupon; numeric, fractional, negative and text quantity | Accepted input changes state; rejected input leaves state unchanged                    |
| Boundary values          | Stock 5 vs attempted 6; cart subtotal below, equal to and above $100                                          | Inclusive thresholds defined independently of the code                                 |
| Decision table           | $100 subtotal with NORTH10; pre-discount shipping threshold                                                   | Discount $10; shipping $0; total $90                                                   |
| State transitions        | Signed out → signed in → cart → checkout → confirmed order → empty cart                                       | State and customer-visible outcomes match the requirement                              |
| Error guessing           | Duplicate checkout request, cross-session order access, tampered request totals                               | One accepted order per cart; protected data inaccessible; server pricing authoritative |

## Manual-to-automation decision model

Service checks cover high-volume rule combinations and state verification; browser checks cover the user-visible journey and critical presentation. Exploratory checks examine interaction consistency alongside machine-verified assertions. Scenario IDs are mapped to requirement IDs and supported by [test execution evidence](https://github.com/malcolmEkekwe/playwright-typescript-framework/actions/runs/50222242508).

The test basis, procedure, expected result and actual evidence remain distinct. Defect severity describes impact; priority defines the order of resolution. A seeded mutation is identified as an intentional negative control, independently of naturally observed findings.

The [companion manual QA case study](https://github.com/malcolmEkekwe/manual-qa-testing-portfolio) expands this design into 21 documented scenarios, observed execution results, exploratory charters and cross-browser defect reproduction.
