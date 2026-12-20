import { Router } from "express";

import * as controller from "./product.controller.js";

import { validate } from "../../middleware/validate.middleware.js";

import {
  createProductSchema,
  updateProductSchema,
  productIdSchema,
  productQuerySchema
} from "./product.schema.js";

const router = Router();

router.post(
  "/",
  validate({ body: createProductSchema }),
  controller.createProduct
);

router.get(
  "/",
  validate({ query: productQuerySchema }),
  controller.getProducts
);

router.get(
  "/:id",
  validate({ params: productIdSchema }),
  controller.getProductById
);

router.patch(
  "/:id",
  validate({
    params: productIdSchema,
    body: updateProductSchema
  }),
  controller.updateProduct
);

router.delete(
  "/:id",
  validate({ params: productIdSchema }),
  controller.deleteProduct
);

export default router;
