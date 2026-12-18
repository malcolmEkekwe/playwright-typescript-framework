import { z } from "zod";
const money = z.number().int().nonnegative();
export const cartLineSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive(),
});
export const totalsSchema = z.object({
  subtotalCents: money,
  discountCents: money,
  shippingCents: money,
  totalCents: money,
});
export const cartSchema = z.object({
  lines: z.array(cartLineSchema),
  coupon: z.string().nullable(),
  totals: totalsSchema,
});
export const orderSchema = z.object({
  id: z.uuid(),
  lines: z.array(cartLineSchema).min(1),
  totals: totalsSchema,
  shippingName: z.string().min(1),
  status: z.literal("confirmed"),
});
export const productSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  priceCents: money,
  stock: z.number().int().nonnegative(),
});
export const catalogSchema = z.object({
  products: z.array(productSchema).min(1),
});
export const errorSchema = z.object({ error: z.string().min(1) });
export type Cart = z.infer<typeof cartSchema>;
export type Order = z.infer<typeof orderSchema>;
