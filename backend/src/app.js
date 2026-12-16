import express from "express";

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
    environment: process.env.NODE_ENV || "development",
    nodeVersion: process.version,
    uptime: Math.floor(process.uptime())
  });
});

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

export default app;
