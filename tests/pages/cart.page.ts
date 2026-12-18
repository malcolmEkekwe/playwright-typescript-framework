import { expect, type Page } from "@playwright/test";
type SummaryField = "subtotal" | "discount" | "shipping" | "total";
export class CartPage {
  constructor(readonly page: Page) {}
  line(name: string) {
    return this.page.getByRole("article", { name, exact: true });
  }
  async change(
    name: string,
    action: "Increase" | "Decrease",
    quantity: number,
  ) {
    const line = this.line(name);
    await line
      .getByRole("button", { name: action + " " + name + " quantity" })
      .click();
    await expect(line.getByTestId("quantity")).toHaveText(String(quantity));
  }
  async remove(name: string) {
    await this.line(name)
      .getByRole("button", { name: "Remove", exact: true })
      .click();
    await expect(this.line(name)).toHaveCount(0);
  }
  async applyCoupon(code: string) {
    await this.page.getByLabel("Promo code").fill(code);
    await this.page.getByRole("button", { name: "Apply" }).click();
  }
  async expectSummary(expected: Partial<Record<SummaryField, string>>) {
    for (const [field, amount] of Object.entries(expected)) {
      await expect(this.page.getByTestId(field)).toHaveText(amount);
    }
  }
  async checkout() {
    await this.page.getByRole("button", { name: "Checkout" }).click();
    await expect(
      this.page.getByRole("heading", { name: "Checkout" }),
    ).toBeVisible();
  }
}
