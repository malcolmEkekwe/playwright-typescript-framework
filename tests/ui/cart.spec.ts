import { test, expect } from "../fixtures/commerce.fixture.ts";
import { catalog } from "../support/data.ts";

test("CART-01 stock status prevents adding unavailable product @smoke", async ({
  signedInShop,
}) => {
  await expect(
    signedInShop
      .product(catalog.case.name)
      .getByRole("button", { name: "Out of stock" }),
  ).toBeDisabled();
});

test("CART-02 cart quantity changes recompute prices and removal empties cart @regression", async ({
  signedInShop,
  cartPage,
  page,
}) => {
  await signedInShop.add(catalog.bottle.name, 1);
  await signedInShop.openCart();
  await cartPage.expectSummary({
    subtotal: "$25.00",
    shipping: "$6.00",
    total: "$31.00",
  });
  await cartPage.change(catalog.bottle.name, "Increase", 2);
  await cartPage.expectSummary({ subtotal: "$50.00", total: "$56.00" });
  await cartPage.change(catalog.bottle.name, "Decrease", 1);
  await cartPage.expectSummary({ subtotal: "$25.00", total: "$31.00" });
  await cartPage.remove(catalog.bottle.name);
  await expect(
    page.getByText("Your cart is empty.", { exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Checkout" })).toBeDisabled();
  await cartPage.expectSummary({ total: "$0.00" });
});

test("CART-03 valid promotion recalculates total at free-shipping boundary @smoke @critical", async ({
  signedInShop,
  cartPage,
  page,
}) => {
  await signedInShop.add(catalog.pack.name, 1);
  await signedInShop.add(catalog.bottle.name, 2);
  await signedInShop.openCart();
  await cartPage.applyCoupon("NORTH10");
  await expect(page.getByRole("status")).toHaveText("Promo code applied");
  await cartPage.expectSummary({
    subtotal: "$100.00",
    discount: "$10.00",
    shipping: "$0.00",
    total: "$90.00",
  });
});

test("CART-04 invalid promotion leaves totals unchanged @regression", async ({
  signedInShop,
  cartPage,
  page,
}) => {
  await signedInShop.add(catalog.lamp.name, 1);
  await signedInShop.openCart();
  await cartPage.applyCoupon("INVALID");
  await expect(page.getByRole("alert")).toHaveText("Promo code is invalid");
  await cartPage.expectSummary({
    subtotal: "$42.00",
    discount: "$0.00",
    shipping: "$6.00",
    total: "$48.00",
  });
});

test("CART-05 cart survives a page reload in the same session @regression", async ({
  signedInShop,
  page,
  cartPage,
}) => {
  await signedInShop.add(catalog.pack.name, 1);
  await page.reload();
  await signedInShop.expectLoaded();
  await signedInShop.openCart();
  await expect(
    cartPage.line(catalog.pack.name).getByTestId("quantity"),
  ).toHaveText("1");
});
