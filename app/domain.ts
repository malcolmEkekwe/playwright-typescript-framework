export type Product = {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  stock: number;
};
export type CartLine = { productId: string; quantity: number };
export type Totals = {
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  totalCents: number;
};
export type Order = {
  id: string;
  lines: CartLine[];
  totals: Totals;
  shippingName: string;
  status: "confirmed";
};

export const products: readonly Product[] = [
  {
    id: "pack",
    name: "Transit Backpack",
    description: "Everyday carry, 22 litres",
    priceCents: 7500,
    stock: 8,
  },
  {
    id: "bottle",
    name: "Trail Bottle",
    description: "Insulated steel, 750 ml",
    priceCents: 2500,
    stock: 5,
  },
  {
    id: "lamp",
    name: "Desk Light",
    description: "Warm dimmable LED",
    priceCents: 4200,
    stock: 3,
  },
  {
    id: "case",
    name: "Travel Case",
    description: "Compact accessory organiser",
    priceCents: 1800,
    stock: 0,
  },
];

export function calculateTotals(
  lines: CartLine[],
  coupon: string | null,
): Totals {
  const subtotalCents = lines.reduce((sum, line) => {
    const product = products.find((item) => item.id === line.productId);
    if (!product) throw new Error("Unknown product");
    return sum + product.priceCents * line.quantity;
  }, 0);
  const discountCents =
    coupon === "NORTH10" ? Math.round(subtotalCents * 0.1) : 0;
  // The opt-in defect is deliberately isolated for a reproducible negative control.
  const freeShipping =
    process.env.DEMO_DEFECT === "shipping-boundary"
      ? subtotalCents > 10000
      : subtotalCents >= 10000;
  const shippingCents = subtotalCents === 0 || freeShipping ? 0 : 600;
  return {
    subtotalCents,
    discountCents,
    shippingCents,
    totalCents: subtotalCents - discountCents + shippingCents,
  };
}
