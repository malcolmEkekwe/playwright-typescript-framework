import { expect, type Page } from "@playwright/test";
import { credentials } from "../support/data.ts";
export class LoginPage {
  constructor(readonly page: Page) {}
  async open() {
    await this.page.goto("/");
    await expect(
      this.page.getByRole("heading", { name: "Sign in" }),
    ).toBeVisible();
  }
  async signIn(
    email = credentials.email as string,
    password = credentials.password as string,
  ) {
    await this.page.getByLabel("Email").fill(email);
    await this.page.getByLabel("Password").fill(password);
    await this.page.getByRole("button", { name: "Sign in" }).click();
  }
}
