import { z } from "zod";

const positiveId = z.number()
  .int()
  .positive()
  .max(2147483647);

const idFromString = z.string()
  .regex(/^[1-9]\d*$/)
  .transform(Number)
  .pipe(positiveId);

const priceSchema = z.union([
  z.string().trim(),
  z.number()
])
  .transform(String)
  .pipe(
    z.string().regex(
      /^\d{1,10}(\.\d{1,2})?$/,
      "Price must be non-negative with up to two decimal places"
    )
  );

export const createProductSchema = z.object({
  categoryId: positiveId,

  name: z.string()
    .trim()
    .min(1)
    .max(150),

  sku: z.string()
    .trim()
    .min(1)
    .max(50),

  description: z.string()
    .trim()
    .max(2000)
    .nullable()
    .optional(),

  price: priceSchema,

  isActive: z.boolean().optional()
}).strict();

export const updateProductSchema = createProductSchema
  .partial()
  .refine(
    data => Object.keys(data).length > 0,
    "Provide at least one field to update"
  );

export const productIdSchema = z.object({
  id: idFromString
});

export const productQuerySchema = z.object({
  search: z.string()
    .trim()
    .min(1)
    .max(100)
    .optional(),

  categoryId: idFromString.optional(),

  minPrice: priceSchema.optional(),

  maxPrice: priceSchema.optional(),

  isActive: z.enum(["true", "false"])
    .transform(value => value === "true")
    .optional(),

  page: idFromString.default(1),

  limit: z.string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .pipe(z.number().int().min(1).max(100))
    .default(10),

  sortBy: z.enum([
    "name",
    "price",
    "createdAt"
  ]).default("createdAt"),

  sortOrder: z.enum([
    "asc",
    "desc"
  ]).default("desc")

}).strict().refine(
  data =>
    data.minPrice === undefined ||
    data.maxPrice === undefined ||
    Number(data.minPrice) <= Number(data.maxPrice),
  "minPrice cannot exceed maxPrice"
);