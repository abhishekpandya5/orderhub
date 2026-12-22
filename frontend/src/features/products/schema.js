import { z } from "zod";
export const price = z
  .string()
  .trim()
  .regex(
    /^\d{1,10}(\.\d{1,2})?$/,
    "Enter a nonnegative price with up to two decimals.",
  );
export const categorySchema = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(1000),
});
export const productSchema = z.object({
  name: z.string().trim().min(1).max(150),
  sku: z.string().trim().min(1).max(50),
  categoryId: z.coerce
    .number()
    .int()
    .positive("Choose a category")
    .max(2147483647),
  price,
  description: z
    .string()
    .trim()
    .max(2000)
    .transform((v) => v || null),
  isActive: z.enum(["true", "false"]).transform((v) => v === "true"),
});
