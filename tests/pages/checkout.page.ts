import { expect, type Page } from "@playwright/test";
import { shippingDetails } from "../support/data.ts";
export class CheckoutPage {
  constructor(readonly page: Page) {}
  async fillShipping(details = shippingDetails()) {
    await this.page.getByLabel("Full name").fill(details.name);
    await this.page.getByLabel("Street address").fill(details.address);
    await this.page.getByLabel("Postal code").fill(details.postal);
  }
  async submit() {
    await this.page.getByRole("button", { name: "Place order" }).click();
  }
  async expectConfirmation(name: string) {
    await expect(
      this.page.getByRole("heading", { name: "Thank you, " + name + "." }),
    ).toBeVisible();
    await expect(this.page.getByTestId("order-id")).toHaveText(
      /^[0-9a-f-]{36}$/,
    );
  }
}
