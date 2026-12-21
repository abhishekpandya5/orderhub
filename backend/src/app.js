import { config } from "./config/env.js";
import { pool } from "./config/database.js";

import express from "express";

import categoryRouter from "./modules/category/category.routes.js";
import productRoutes from "./modules/product/product.routes.js";
import authRoutes from "./modules/user/auth.routes.js";
import inventoryRoutes from "./modules/inventory/inventory.routes.js";
import orderRoutes from "./modules/order/order.routes.js";

import { errorHandler } from "./middleware/error.middleware.js";
import { notFoundHandler } from "./middleware/not-found.middleware.js";

const app = express();

// Built-in middleware
app.use(express.json());

// Health check API
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "OrderHub API",
    timestamp: new Date().toISOString()
  });
});

// Application information API
app.get("/api/v1/info", (req, res) => {
  res.status(200).json({
    name: "OrderHub",
    version: "1.0.0",
    environment: config.environment,
    nodeVersion: process.version,
    uptime: Math.floor(process.uptime())
  });
});

app.get("/ready", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.status(200).json({
      status: "ready",
      database: "connected"
    });
  } catch (error) {
    console.error("Database readiness check failed:", error.message);

    res.status(503).json({
      status: "not_ready",
      database: "unavailable"
    });
  }
});

app.use("/api/v1/categories", categoryRouter);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/inventory", inventoryRoutes);
app.use("/api/v1/orders", orderRoutes);

// Handle unknown routes
// app.use((req, res, next) => {
//   res.status(404).json({
//     success: false,
//     message: "Route not found"
//   });
// });

app.get("/test-error", async (req, res) => {
  throw new Error("Testing async error handling");
});

// Handle unknown routes
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
