import "express-async-errors";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { getDB } from "./config/db.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import enquiryRoutes from "./routes/enquiryRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import trackingRoutes from "./routes/trackingRoutes.js";
import { errorHandler, notFound } from "./middleware/error.js";
import { requestId } from "./middleware/requestId.js";
import { applySecurityMiddleware } from "./middleware/security.js";

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(requestId);
applySecurityMiddleware(app);

app.use(
  "/uploads",
  express.static(path.join(__dirname, "..", "uploads"), {
    maxAge: "30d",
    immutable: true
  })
);

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "DJI Dronic World API",
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

app.get("/api/ready", (_req, res) => {
  let ready = false;
  try {
    getDB().prepare("SELECT 1").get();
    ready = true;
  } catch {
    ready = false;
  }
  res.status(ready ? 200 : 503).json({
    status: ready ? "ready" : "not_ready",
    database: ready ? "sqlite_connected" : "sqlite_disconnected"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/enquiries", enquiryRoutes);
app.use("/api/tracking", trackingRoutes);
app.use("/api/analytics", analyticsRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
