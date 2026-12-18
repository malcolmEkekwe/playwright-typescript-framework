// Test oracles are independent of the application implementation.
export const credentials = {
  email: "shopper@example.test",
  password: "DemoPass!24",
} as const;
export const catalog = {
  pack: { id: "pack", name: "Transit Backpack", priceCents: 7500, stock: 8 },
  bottle: { id: "bottle", name: "Trail Bottle", priceCents: 2500, stock: 5 },
  lamp: { id: "lamp", name: "Desk Light", priceCents: 4200, stock: 3 },
  case: { id: "case", name: "Travel Case", priceCents: 1800, stock: 0 },
} as const;
type ShippingDetails = { name: string; address: string; postal: string };
export function shippingDetails(
  overrides: Partial<ShippingDetails> = {},
): ShippingDetails {
  return {
    name: "Alex Morgan",
    address: "12 Test Street",
    postal: "10001",
    ...overrides,
  };
}
