import { Router } from "express";

import * as categoryController from "./category.controller.js";

import { validate } from "../../middleware/validate.middleware.js";

import {
  createCategorySchema,
  updateCategorySchema,
  categoryIdSchema
} from "./category.schema.js";

import { authenticate, authorize } from "../../middleware/auth.middleware.js";

const router = Router();

router.post(
  "/",
  authenticate,
  authorize("admin"),
  validate({ body: createCategorySchema }),
  categoryController.createCategory
);

router.get("/", categoryController.getCategories);

router.get(
  "/:id",
  validate({ params: categoryIdSchema }),
  categoryController.getCategoryById
);

router.patch(
  "/:id",
  authenticate,
  authorize("admin"),
  validate({
    params: categoryIdSchema,
    body: updateCategorySchema
  }),
  categoryController.updateCategory
);

router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  validate({ params: categoryIdSchema }),
  categoryController.deleteCategory
);

export default router;
