import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import hpp from "hpp";
import morgan from "morgan";
import { env } from "../config/env.js";

export function applySecurityMiddleware(app) {
  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.corsOrigins.includes(origin)) return callback(null, true);
        callback(new Error("Not allowed by CORS"));
      },
      credentials: true
    })
  );

  app.use(requestSizeGuard);
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));
  app.use(cookieParser());
  app.use(hpp({ whitelist: ["category", "type", "sort", "page", "limit", "search"] }));
  app.use(compression());
  app.use(
    rateLimit({
      windowMs: env.rateLimitWindowMs,
      limit: env.rateLimitMax,
      standardHeaders: "draft-7",
      legacyHeaders: false,
      message: { message: "Too many requests. Please try again later." }
    })
  );
  app.use(morgan(env.isProduction ? "combined" : "dev"));
}

function requestSizeGuard(req, res, next) {
  const length = Number(req.headers["content-length"] || 0);
  if (length > 10 * 1024 * 1024) {
    return res.status(413).json({ message: "Request payload too large" });
  }
  next();
}
