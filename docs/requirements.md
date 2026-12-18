# Northstar Supply: test basis

The sandbox's specification is the test oracle. All products, identities, addresses, and orders are synthetic.

| ID  | Requirement                                                                                                                                                                                                                  |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R01 | Correct demo credentials establish an isolated session. Invalid credentials produce 401; sign-out invalidates that session.                                                                                                  |
| R02 | The catalogue returns four defined SKUs with a nonnegative price and stock. Unavailable products cannot be purchased.                                                                                                        |
| R03 | Cart quantities are integers, zero removes an item, and a quantity may not exceed the stated stock. Unknown SKUs return 404. Invalid cart requests do not mutate state.                                                      |
| R04 | Subtotal is the sum of price times quantity, in integer USD cents. Shipping is $6 for a nonempty cart with subtotal below $100; it is free at $100 or above. The threshold uses pre-discount subtotal. Empty carts total $0. |
| R05 | NORTH10 applies a 10% discount to subtotal, rounded to the nearest cent. Invalid codes return 422 and do not alter the cart.                                                                                                 |
| R06 | Checkout requires a nonempty cart and nonblank full name, street address, and postal code. The server computes authoritative totals and ignores any client-supplied price fields.                                            |
| R07 | Successful checkout returns a confirmed order, clears the cart and prevents immediate repeat submission for that same cart. Orders can be retrieved within their originating session.                                        |
| R08 | Anonymous requests to protected routes are rejected; a different session may not see the original session's cart/order. Session state persists on page refresh.                                                              |
| R09 | Essential sign-in, catalogue, cart and checkout pages expose usable semantic controls and have no violations of the specified automated axe rules.                                                                           |
| R10 | Catalogue/cart remain usable on the emulated mobile viewport without horizontal document overflow.                                                                                                                           |

## Catalogue

| SKU    | Name             | Unit price | Stock |
| ------ | ---------------- | ---------: | ----: |
| pack   | Transit Backpack |     $75.00 |     8 |
| bottle | Trail Bottle     |     $25.00 |     5 |
| lamp   | Desk Light       |     $42.00 |     3 |
| case   | Travel Case      |     $18.00 |     0 |

Stock is a per-order limit in this fixture, not shared live inventory. Actual payment processing, network faults, password recovery, multi-account identities and real address validation are out of scope.
