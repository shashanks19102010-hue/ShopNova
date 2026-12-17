import express from "express";
import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import apiRoutes from "./routes";
import { errorHandler } from "./middleware/error-handler";
import { notFoundHandler } from "./middleware/not-found";
import { env } from "./config/env";
import { prisma } from "./lib/prisma";
import { redisHealth } from "./lib/redis";

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", env.NODE_ENV === "production" ? 1 : false);
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: "cross-origin" } }));
const allowedOrigins = new Set([env.WEB_URL, "http://localhost:8081", "http://localhost:19006", "http://127.0.0.1:3000"]);
app.use(cors({ origin(origin, callback) {
  if (!origin || allowedOrigins.has(origin)) return callback(null, true);
  return callback(new Error("Origin is not allowed by CORS"));
}, credentials: true, methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"], allowedHeaders: ["Content-Type", "Authorization", "X-Client-Platform", "Idempotency-Key"] }));
app.use(compression());
app.use(express.json({ limit: "1mb", verify: (req, _res, buffer) => { (req as express.Request & { rawBody?: Buffer }).rawBody = Buffer.from(buffer); } }));
app.use(express.urlencoded({ extended: false, limit: "100kb" }));
app.use(cookieParser());
app.get("/health", (_req, res) => res.json({ status: "ok", service: "supernova-api", timestamp: new Date().toISOString() }));
app.get("/health/ready", async (_req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    const redis = await redisHealth();
    res.json({ status: "ready", database: "ready", redis });
  } catch (error) { next(error); }
});
app.use("/api/v1", rateLimit({ windowMs: 60 * 1000, limit: 240, standardHeaders: "draft-7", legacyHeaders: false }));
app.use("/api/v1/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: "draft-7", legacyHeaders: false, message: { success: false, error: { code: "RATE_LIMITED", message: "Too many authentication attempts. Try again later." } } }));
app.use("/api/v1", apiRoutes);
app.use(notFoundHandler);
app.use(errorHandler);
export default app;
