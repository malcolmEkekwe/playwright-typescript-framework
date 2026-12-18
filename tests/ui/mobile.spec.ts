import { test, expect } from "../fixtures/commerce.fixture.ts";
test("RESP-01 catalogue and cart remain usable without horizontal overflow @regression @responsive", async ({
  signedInShop,
  page,
}) => {
  await signedInShop.add("Trail Bottle", 1);
  await signedInShop.openCart();
  await expect(page.getByRole("button", { name: "Checkout" })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
