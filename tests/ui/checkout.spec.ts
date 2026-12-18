import { test, expect } from "../fixtures/commerce.fixture.ts";
import { decode } from "../support/commerce-client.ts";
import { orderSchema } from "../support/contracts.ts";
import { catalog, shippingDetails } from "../support/data.ts";

test("CHECK-01 checkout confirms order and persists authoritative totals @smoke @critical", async ({
  signedInShop,
  cartPage,
  checkoutPage,
  page,
}) => {
  await test.step("Prepare cart", async () => {
    await signedInShop.add(catalog.pack.name, 1);
    await signedInShop.add(catalog.bottle.name, 2);
    await signedInShop.openCart();
    await cartPage.checkout();
  });
  await test.step("Complete shipping and submit", async () => {
    await checkoutPage.fillShipping();
    await checkoutPage.submit();
    await checkoutPage.expectConfirmation(shippingDetails().name);
  });
  await test.step("Verify persisted order through API", async () => {
    const id = await page.getByTestId("order-id").innerText();
    const order = await decode(
      await page.request.get("/api/orders/" + id),
      200,
      orderSchema,
    );
    expect(order.totals).toEqual({
      subtotalCents: 10000,
      discountCents: 0,
      shippingCents: 0,
      totalCents: 10000,
    });
    expect(order.lines).toEqual(
      expect.arrayContaining([
        { productId: "pack", quantity: 1 },
        { productId: "bottle", quantity: 1 },
      ]),
    );
    await expect(page.getByRole("button", { name: "Cart (0)" })).toBeVisible();
  });
});

test("CHECK-02 missing required shipping fields prevent checkout @regression", async ({
  signedInShop,
  cartPage,
  checkoutPage,
  page,
}) => {
  await signedInShop.add(catalog.bottle.name, 1);
  await signedInShop.openCart();
  await cartPage.checkout();
  await checkoutPage.fillShipping(shippingDetails({ postal: "" }));
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST" && request.url().endsWith("/api/checkout"))
      requests.push(request.url());
  });
  await checkoutPage.submit();
  await expect(page.getByLabel("Postal code")).toBeFocused();
  expect(
    await page
      .getByLabel("Postal code")
      .evaluate((element: HTMLInputElement) => element.validity.valueMissing),
  ).toBe(true);
  expect(requests).toEqual([]);
  await expect(page.getByRole("heading", { name: "Checkout" })).toBeVisible();
});
