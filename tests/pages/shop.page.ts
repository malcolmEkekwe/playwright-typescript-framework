import { expect, type Page } from "@playwright/test";
export class ShopPage {
  constructor(readonly page: Page) {}
  async expectLoaded() {
    await expect(
      this.page.getByRole("heading", { name: "Made for the everyday." }),
    ).toBeVisible();
  }
  product(name: string) {
    return this.page.getByRole("article", { name, exact: true });
  }
  async add(name: string, expectedCount: number) {
    await this.product(name)
      .getByRole("button", { name: "Add to cart" })
      .click();
    await expect(
      this.page.getByRole("button", { name: "Cart (" + expectedCount + ")" }),
    ).toBeVisible();
  }
  async openCart() {
    await this.page.getByRole("button", { name: /^Cart \(/ }).click();
    await expect(
      this.page.getByRole("heading", { name: "Your cart" }),
    ).toBeVisible();
  }
}
