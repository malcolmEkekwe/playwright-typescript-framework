import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "../fixtures/commerce.fixture.ts";
const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

test("A11Y-01 sign-in passes automated WCAG A/AA rules @regression @a11y", async ({
  loginPage,
  page,
}, testInfo) => {
  await loginPage.open();
  const results = await new AxeBuilder({ page }).withTags(tags).analyze();
  await testInfo.attach("axe-results", {
    body: JSON.stringify(results.violations, null, 2),
    contentType: "application/json",
  });
  expect(results.violations).toEqual([]);
});

test("A11Y-02 catalogue, cart and checkout pass automated WCAG A/AA rules @regression @a11y", async ({
  signedInShop,
  cartPage,
  page,
}, testInfo) => {
  const catalog = await new AxeBuilder({ page }).withTags(tags).analyze();
  await testInfo.attach("catalog-axe", {
    body: JSON.stringify(catalog.violations, null, 2),
    contentType: "application/json",
  });
  expect(catalog.violations).toEqual([]);
  await signedInShop.add("Trail Bottle", 1);
  await signedInShop.openCart();
  const cart = await new AxeBuilder({ page }).withTags(tags).analyze();
  await testInfo.attach("cart-axe", {
    body: JSON.stringify(cart.violations, null, 2),
    contentType: "application/json",
  });
  expect(cart.violations).toEqual([]);
  await cartPage.checkout();
  const checkout = await new AxeBuilder({ page }).withTags(tags).analyze();
  await testInfo.attach("checkout-axe", {
    body: JSON.stringify(checkout.violations, null, 2),
    contentType: "application/json",
  });
  expect(checkout.violations).toEqual([]);
});
