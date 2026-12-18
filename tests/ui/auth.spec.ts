import { test, expect } from "../fixtures/commerce.fixture.ts";

test("AUTH-01 valid credentials open the catalogue @smoke @critical", async ({
  loginPage,
  shop,
}) => {
  await loginPage.open();
  await loginPage.signIn();
  await shop.expectLoaded();
});

test("AUTH-02 invalid credentials show an error without authenticating @regression", async ({
  loginPage,
  page,
}) => {
  await loginPage.open();
  await loginPage.signIn("shopper@example.test", "incorrect-password");
  await expect(page.getByRole("alert")).toHaveText("Invalid email or password");
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  expect((await page.request.get("/api/cart")).status()).toBe(401);
});

test("AUTH-03 signing out invalidates the session @smoke @critical", async ({
  signedInShop,
  page,
}) => {
  await signedInShop.add("Trail Bottle", 1);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  expect((await page.request.get("/api/cart")).status()).toBe(401);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});
