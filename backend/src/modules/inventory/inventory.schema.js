import { z } from "zod";

export const productIdSchema = z.object({
  productId: z.string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .pipe(
      z.number().int().positive().max(2147483647)
    )
});

export const updateInventorySchema = z.object({
  quantity: z.number()
    .int()
    .min(0)
    .max(1000000)
}).strict();