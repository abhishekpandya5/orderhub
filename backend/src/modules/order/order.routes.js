/**
 * @noprettier
 */
import { Router } from "express";

import * as controller from "./order.controller.js";

import {
  authenticate,
  authorize
} from "../../middleware/auth.middleware.js";

import {
  validate
} from "../../middleware/validate.middleware.js";

import {
  createOrderSchema,
  orderIdSchema
} from "./order.schema.js";

const router = Router();

router.use(authenticate);

router.post(
  "/",
  authorize("customer"),
  validate({ body: createOrderSchema }),
  controller.createOrder
);

router.get(
  "/",
  controller.getOrders
);

router.get(
  "/:id",
  validate({ params: orderIdSchema }),
  controller.getOrderById
);

export default router;