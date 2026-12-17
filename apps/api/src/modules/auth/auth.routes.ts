import { Router } from "express";
import { authController } from "./auth.controller";
import { validate } from "../../middleware/validate";
import { asyncHandler } from "../../utils/async-handler";
import { loginSchema, registerSchema, refreshSchema, forgotPasswordSchema, resetPasswordSchema, googleSchema } from "./auth.schemas";
import { rateLimit } from "express-rate-limit";

const router = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false, message: { success: false, error: { code: "RATE_LIMITED", message: "Too many attempts. Try again later." } } });
router.post("/register", authLimiter, validate(registerSchema), asyncHandler(authController.register));
router.post("/login", authLimiter, validate(loginSchema), asyncHandler(authController.login));
router.post("/refresh", validate(refreshSchema), asyncHandler(authController.refresh));
router.post("/logout", asyncHandler(authController.logout));
router.post("/forgot-password", authLimiter, validate(forgotPasswordSchema), asyncHandler(authController.forgotPassword));
router.post("/reset-password", authLimiter, validate(resetPasswordSchema), asyncHandler(authController.resetPassword));
router.post("/google", authLimiter, validate(googleSchema), asyncHandler(authController.google));
export default router;
