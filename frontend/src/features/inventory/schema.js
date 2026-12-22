import { z } from "zod";
export const stockSchema = z.object({
  quantity: z
    .string()
    .regex(/^\d+$/, "Enter a whole number.")
    .transform(Number)
    .pipe(z.number().int().min(0).max(1000000)),
});
