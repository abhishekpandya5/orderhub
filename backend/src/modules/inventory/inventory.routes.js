import { Router } from "express";

import * as controller from "./inventory.controller.js";

import {
  authenticate,
  authorize
} from "../../middleware/auth.middleware.js";

import {
  validate
} from "../../middleware/validate.middleware.js";

import {
  productIdSchema,
  updateInventorySchema
} from "./inventory.schema.js";

const router = Router();

router.use(authenticate, authorize("admin"));

router.get("/", controller.getInventory);

router.get(
  "/:productId",
  validate({ params: productIdSchema }),
  controller.getInventoryByProductId
);

router.patch(
  "/:productId",
  validate({
    params: productIdSchema,
    body: updateInventorySchema
  }),
  controller.updateInventory
);

export default router;