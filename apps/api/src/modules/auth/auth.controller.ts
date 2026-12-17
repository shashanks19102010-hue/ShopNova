import type { Request, Response } from "express";
import { authService } from "./auth.service";
import { sendPasswordResetEmail } from "../../utils/email";
import { env } from "../../config/env";

const COOKIE_NAME = "sn_refresh";
const cookieOptions = { httpOnly: true, secure: env.NODE_ENV === "production", sameSite: "lax" as const, path: "/api/v1/auth", maxAge: env.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000 };
const meta = (req: Request) => ({ userAgent: req.get("user-agent"), ipAddress: req.ip });
const mobile = (req: Request) => req.get("x-client-platform") === "mobile";

function respondWithTokens(req: Request, res: Response, pair: Awaited<ReturnType<typeof authService.login>>) {
  res.cookie(COOKIE_NAME, pair.refreshToken, cookieOptions);
  const payload: Record<string, unknown> = { success: true, data: { accessToken: pair.accessToken, user: pair.user } };
  if (mobile(req)) (payload.data as Record<string, unknown>).refreshToken = pair.refreshToken;
  res.status(200).json(payload);
}

export const authController = {
  async register(req: Request, res: Response) { const pair = await authService.register(req.body, meta(req)); res.status(201); respondWithTokens(req, res, pair); },
  async login(req: Request, res: Response) { const pair = await authService.login(req.body, meta(req)); respondWithTokens(req, res, pair); },
  async refresh(req: Request, res: Response) {
    const token = req.cookies?.[COOKIE_NAME] || req.body.refreshToken;
    const pair = await authService.refresh(token || "", meta(req));
    respondWithTokens(req, res, pair);
  },
  async logout(req: Request, res: Response) { await authService.logout(req.cookies?.[COOKIE_NAME] || req.body.refreshToken); res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: 0 }); res.json({ success: true }); },
  async forgotPassword(req: Request, res: Response) {
    const result = await authService.forgotPassword(req.body.email);
    if (result) {
      const resetUrl = `${env.WEB_URL}/reset-password?token=${encodeURIComponent(result.token)}`;
      await sendPasswordResetEmail(result.email, resetUrl);
    }
    res.json({ success: true, message: "If the account exists, a password reset link will be sent." });
  },
  async resetPassword(req: Request, res: Response) { await authService.resetPassword(req.body.token, req.body.password); res.json({ success: true, message: "Password updated. Please sign in again." }); },
  async google(req: Request, res: Response) { const pair = await authService.googleSignIn(req.body.idToken, meta(req)); respondWithTokens(req, res, pair); },
};
