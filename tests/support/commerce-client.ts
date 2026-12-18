import {
  expect,
  type APIRequestContext,
  type APIResponse,
} from "@playwright/test";
import { z } from "zod";
import { cartSchema, orderSchema, catalogSchema } from "./contracts.ts";
import { credentials, shippingDetails } from "./data.ts";

export async function decode<T>(
  response: APIResponse,
  status: number,
  schema: z.ZodType<T>,
): Promise<T> {
  expect(response.status(), await response.text()).toBe(status);
  expect(response.headers()["content-type"]).toContain("application/json");
  const payload: unknown = await response.json();
  return schema.parse(payload);
}

export class CommerceClient {
  constructor(readonly request: APIRequestContext) {}
  async signIn() {
    return decode(
      await this.request.post("/api/login", { data: credentials }),
      200,
      z.object({ email: z.literal(credentials.email) }),
    );
  }
  async products() {
    return decode(await this.request.get("/api/products"), 200, catalogSchema);
  }
  async cart() {
    return decode(await this.request.get("/api/cart"), 200, cartSchema);
  }
  async setQuantity(productId: string, quantity: number) {
    return decode(
      await this.request.put("/api/cart/items", {
        data: { productId, quantity },
      }),
      200,
      cartSchema,
    );
  }
  async coupon(code: string) {
    return decode(
      await this.request.post("/api/cart/coupon", { data: { code } }),
      200,
      cartSchema,
    );
  }
  async checkout(details = shippingDetails()) {
    return decode(
      await this.request.post("/api/checkout", { data: details }),
      201,
      orderSchema,
    );
  }
  async order(id: string) {
    return decode(
      await this.request.get("/api/orders/" + id),
      200,
      orderSchema,
    );
  }
}
