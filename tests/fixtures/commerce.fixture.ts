import { test as base, expect } from "@playwright/test";
import { LoginPage } from "../pages/login.page.ts";
import { ShopPage } from "../pages/shop.page.ts";
import { CartPage } from "../pages/cart.page.ts";
import { CheckoutPage } from "../pages/checkout.page.ts";
import { CommerceClient } from "../support/commerce-client.ts";

type Fixtures = {
  loginPage: LoginPage;
  shop: ShopPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  signedInShop: ShopPage;
  client: CommerceClient;
  authenticatedClient: CommerceClient;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  shop: async ({ page }, use) => {
    await use(new ShopPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  // page.request shares the browser context's cookies. Authenticate through the
  // API for tests that are not specifically verifying the sign-in UI.
  signedInShop: async ({ page, shop }, use) => {
    await new CommerceClient(page.request).signIn();
    await page.goto("/");
    await shop.expectLoaded();
    await use(shop);
  },
  client: async ({ request }, use) => {
    await use(new CommerceClient(request));
  },
  authenticatedClient: async ({ client }, use) => {
    await client.signIn();
    await use(client);
  },
});
export { expect };
