import { z } from "zod";
export const orderSchema = z.strictObject({
  items: z
    .array(
      z.strictObject({
        productId: z.number().int().positive().max(2147483647),
        quantity: z
          .string()
          .regex(/^\d+$/, "Enter a whole number.")
          .transform(Number)
          .pipe(z.number().int().min(1).max(100)),
      }),
    )
    .min(1, "Add at least one product.")
    .max(50)
    .refine(
      (items) => new Set(items.map((i) => i.productId)).size === items.length,
      "Choose each product only once.",
    ),
});
export function addItem(items, product) {
  if (items.length >= 50 || items.some((i) => i.id === product.id))
    return items;
  return [...items, { ...product, quantity: "1" }];
}
export function cents(item) {
  const [whole, fraction = ""] = item.price.split(".");
  return /^\d+$/.test(item.quantity) && +item.quantity <= 100
    ? (Number(whole) * 100 + Number(fraction.padEnd(2, "0"))) *
        Number(item.quantity)
    : 0;
}
export function payload(items) {
  return orderSchema.safeParse({
    items: items.map(({ id, quantity }) => ({ productId: id, quantity })),
  });
}
