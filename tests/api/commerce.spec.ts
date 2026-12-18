import { request as apiRequest } from "@playwright/test";
import { test, expect } from "../fixtures/commerce.fixture.ts";
import { CommerceClient, decode } from "../support/commerce-client.ts";
import { errorSchema, orderSchema } from "../support/contracts.ts";
import { catalog, shippingDetails } from "../support/data.ts";

test("API-01 catalogue matches product contract and seeded prices @smoke", async ({
  client,
}) => {
  const result = await client.products();
  expect(result.products).toHaveLength(4);
  for (const item of Object.values(catalog)) {
    expect(result.products).toContainEqual(expect.objectContaining(item));
  }
});

test("API-02 anonymous access to protected cart and checkout is rejected @smoke @critical", async ({
  request,
}) => {
  for (const response of [
    await request.get("/api/cart"),
    await request.post("/api/checkout", { data: shippingDetails() }),
  ]) {
    expect(await decode(response, 401, errorSchema)).toEqual({
      error: "Sign in required",
    });
  }
});

const invalidQuantities = [
  { id: "03", value: -1, label: "negative quantity" },
  { id: "04", value: 1.5, label: "fractional quantity" },
  { id: "05", value: 6, label: "quantity above stock" },
  { id: "06", value: "2", label: "string quantity" },
] as const;
for (const scenario of invalidQuantities) {
  test(
    "API-" +
      scenario.id +
      " rejects " +
      scenario.label +
      " without mutating cart @regression",
    async ({ authenticatedClient: client }) => {
      await client.setQuantity(catalog.bottle.id, 1);
      const before = await client.cart();
      const response = await client.request.put("/api/cart/items", {
        data: { productId: catalog.bottle.id, quantity: scenario.value },
      });
      expect(await decode(response, 422, errorSchema)).toEqual({
        error: "Quantity exceeds available stock or is invalid",
      });
      expect(await client.cart()).toEqual(before);
    },
  );
}

test("API-07 exact-stock quantity accepted; out-of-stock and unknown products rejected @regression", async ({
  authenticatedClient: client,
}) => {
  const cart = await client.setQuantity(catalog.bottle.id, 5);
  expect(cart.lines).toEqual([{ productId: "bottle", quantity: 5 }]);
  await decode(
    await client.request.put("/api/cart/items", {
      data: { productId: "case", quantity: 1 },
    }),
    422,
    errorSchema,
  );
  await decode(
    await client.request.put("/api/cart/items", {
      data: { productId: "nonexistent", quantity: 1 },
    }),
    404,
    errorSchema,
  );
  expect(await client.cart()).toEqual(cart);
});

test("API-08 charges shipping below $100 @regression @critical", async ({
  authenticatedClient: client,
}) => {
  const cart = await client.setQuantity("pack", 1);
  expect(cart.totals).toEqual({
    subtotalCents: 7500,
    discountCents: 0,
    shippingCents: 600,
    totalCents: 8100,
  });
});

test("API-09 free shipping begins exactly at $100 @smoke @critical @mutation-target", async ({
  authenticatedClient: client,
}) => {
  await client.setQuantity("pack", 1);
  const cart = await client.setQuantity("bottle", 1);
  expect(
    cart.totals.shippingCents,
    "Shipping must be free at the $100 inclusive boundary",
  ).toBe(0);
  expect(cart.totals.totalCents).toBe(10000);
});

test("API-10 above threshold remains free even after promotion reduces net subtotal @regression", async ({
  authenticatedClient: client,
}) => {
  await client.setQuantity("pack", 1);
  await client.setQuantity("bottle", 2);
  const cart = await client.coupon("NORTH10");
  expect(cart.totals).toEqual({
    subtotalCents: 12500,
    discountCents: 1250,
    shippingCents: 0,
    totalCents: 11250,
  });
  await client.setQuantity("bottle", 1);
  expect((await client.cart()).totals).toEqual({
    subtotalCents: 10000,
    discountCents: 1000,
    shippingCents: 0,
    totalCents: 9000,
  });
});

test("API-11 client-supplied price cannot override server-authoritative checkout total @smoke @critical", async ({
  authenticatedClient: client,
}) => {
  await client.setQuantity("lamp", 1);
  const order = await decode(
    await client.request.post("/api/checkout", {
      data: { ...shippingDetails(), totalCents: 1, discountCents: 99999 },
    }),
    201,
    orderSchema,
  );
  expect(order.totals).toEqual({
    subtotalCents: 4200,
    discountCents: 0,
    shippingCents: 600,
    totalCents: 4800,
  });
  expect(await client.order(order.id)).toEqual(order);
});

test("API-12 empty cart and repeated checkout cannot create duplicate order @smoke @critical", async ({
  authenticatedClient: client,
}) => {
  await decode(
    await client.request.post("/api/checkout", { data: shippingDetails() }),
    409,
    errorSchema,
  );
  await client.setQuantity("bottle", 1);
  const order = await client.checkout();
  await decode(
    await client.request.post("/api/checkout", { data: shippingDetails() }),
    409,
    errorSchema,
  );
  expect(await client.order(order.id)).toEqual(order);
  expect((await client.cart()).lines).toEqual([]);
});

test("API-13 incomplete shipping details do not consume cart @regression", async ({
  authenticatedClient: client,
}) => {
  await client.setQuantity("bottle", 1);
  const before = await client.cart();
  await decode(
    await client.request.post("/api/checkout", {
      data: shippingDetails({ name: "   " }),
    }),
    422,
    errorSchema,
  );
  expect(await client.cart()).toEqual(before);
});

test("API-14 independent sessions cannot read each other’s carts or orders @smoke @critical", async ({
  authenticatedClient: first,
  baseURL,
}) => {
  const secondContext = await apiRequest.newContext({ baseURL });
  try {
    const second = new CommerceClient(secondContext);
    await second.signIn();
    await first.setQuantity("pack", 1);
    expect((await second.cart()).lines).toEqual([]);
    const order = await first.checkout();
    await decode(
      await second.request.get("/api/orders/" + order.id),
      404,
      errorSchema,
    );
    expect(await first.order(order.id)).toEqual(order);
  } finally {
    await secondContext.dispose();
  }
});

test("API-15 simultaneous checkout requests produce one order only @regression @critical", async ({
  authenticatedClient: client,
}) => {
  await client.setQuantity("bottle", 1);
  const responses = await Promise.all([
    client.request.post("/api/checkout", { data: shippingDetails() }),
    client.request.post("/api/checkout", { data: shippingDetails() }),
  ]);
  expect(responses.map((response) => response.status()).sort()).toEqual([
    201, 409,
  ]);
  for (const response of responses) {
    if (response.status() === 201) orderSchema.parse(await response.json());
    else await decode(response, 409, errorSchema);
  }
  expect((await client.cart()).lines).toEqual([]);
});
