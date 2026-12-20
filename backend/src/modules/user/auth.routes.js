import { Router } from "express";

import { rateLimit } from "express-rate-limit";

import * as controller from "./auth.controller.js";

import { registerSchema, loginSchema } from "./auth.schema.js";

import { validate } from "../../middleware/validate.middleware.js";

import { authenticate } from "../../middleware/auth.middleware.js";

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts"
  }
});

router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

router.post(
  "/register",
  authLimiter,
  validate({ body: registerSchema }),
  controller.register
);

router.post(
  "/login",
  authLimiter,
  validate({ body: loginSchema }),
  controller.login
);

router.get("/me", authenticate, controller.getMe);

export default router;
