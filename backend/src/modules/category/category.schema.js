import { z } from "zod";

export const createCategorySchema = z.strictObject({
  name: z.string().trim().min(1).max(100),

  description: z.string().trim().max(1000).nullable().optional()
});

export const updateCategorySchema = createCategorySchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided"
  });

export const categoryIdSchema = z.strictObject({
  id: z
    .string()
    .regex(/^[1-9]\d*$/, "Invalid category ID")
    .transform(Number)
    .pipe(z.number().int().positive().max(2147483647))
});
