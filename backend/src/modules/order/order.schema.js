import { z } from "zod";

export const createOrderSchema = z.object({
  items: z.array(
    z.object({
      productId: z.number()
        .int()
        .positive()
        .max(2147483647),

      quantity: z.number()
        .int()
        .min(1)
        .max(100)

    }).strict()
  )
    .min(1)
    .max(50)
    .refine(
      items =>
        new Set(items.map(item => item.productId)).size
          === items.length,
      "Duplicate product IDs are not allowed"
    )

}).strict();


export const orderIdSchema = z.object({
  id: z.string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .pipe(
      z.number().int().positive().max(2147483647)
    )
});