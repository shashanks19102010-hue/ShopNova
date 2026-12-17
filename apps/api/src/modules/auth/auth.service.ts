import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import { prisma } from "../../lib/prisma";
import { env } from "../../config/env";
import { conflict, unauthorized, notFound } from "../../utils/errors";
import type { LoginInput, RegisterInput } from "@supernova/shared";

const googleClient = env.GOOGLE_CLIENT_ID ? new OAuth2Client(env.GOOGLE_CLIENT_ID) : null;
const refreshExpiry = () => new Date(Date.now() + env.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000);
const hashToken = (token: string) => crypto.createHash("sha256").update(token).digest("hex");

type SafeUser = { id: string; name: string; email: string; role: "USER" | "ADMIN" | "SELLER" };

async function issueTokens(user: SafeUser, meta?: { userAgent?: string; ipAddress?: string }) {
  const accessToken = jwt.sign({ sub: user.id, role: user.role, email: user.email }, env.JWT_ACCESS_SECRET, { expiresIn: env.ACCESS_TOKEN_TTL as jwt.SignOptions["expiresIn"] });
  const refreshToken = crypto.randomBytes(48).toString("base64url");
  await prisma.refreshToken.create({ data: { userId: user.id, tokenHash: hashToken(refreshToken), expiresAt: refreshExpiry(), userAgent: meta?.userAgent, ipAddress: meta?.ipAddress } });
  return { accessToken, refreshToken, user };
}

export const authService = {
  async register(input: RegisterInput, meta?: { userAgent?: string; ipAddress?: string }) {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) throw conflict("An account with this email already exists");
    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await prisma.user.create({
      data: { name: input.name, email: input.email, passwordHash, cart: { create: {} }, wishlist: { create: {} } },
      select: { id: true, name: true, email: true, role: true },
    });
    return issueTokens(user, meta);
  },
  async login(input: LoginInput, meta?: { userAgent?: string; ipAddress?: string }) {
    const user = await prisma.user.findUnique({ where: { email: input.email } });
    if (!user || !user.passwordHash || !user.isActive || !(await bcrypt.compare(input.password, user.passwordHash))) {
      throw unauthorized("Email or password is incorrect");
    }
    return issueTokens({ id: user.id, name: user.name, email: user.email, role: user.role }, meta);
  },
  async refresh(token: string, meta?: { userAgent?: string; ipAddress?: string }) {
    const tokenHash = hashToken(token);
    const stored = await prisma.refreshToken.findUnique({ where: { tokenHash }, include: { user: true } });
    if (!stored || stored.revokedAt || stored.expiresAt <= new Date() || !stored.user.isActive) throw unauthorized("Refresh token is invalid or expired");
    const claimed = await prisma.refreshToken.updateMany({ where: { id: stored.id, revokedAt: null, expiresAt: { gt: new Date() } }, data: { revokedAt: new Date() } });
    if (claimed.count !== 1) throw unauthorized("Refresh token has already been used");
    return issueTokens({ id: stored.user.id, name: stored.user.name, email: stored.user.email, role: stored.user.role }, meta);
  },
  async logout(token?: string) {
    if (!token) return;
    await prisma.refreshToken.updateMany({ where: { tokenHash: hashToken(token), revokedAt: null }, data: { revokedAt: new Date() } });
  },
  async forgotPassword(email: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    // Always return the same outward response so callers cannot enumerate accounts.
    if (!user) return null;
    const token = crypto.randomBytes(36).toString("base64url");
    await prisma.$transaction(async (tx) => {
      await tx.passwordResetToken.updateMany({ where: { userId: user.id, usedAt: null }, data: { usedAt: new Date() } });
      await tx.passwordResetToken.create({ data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 30 * 60 * 1000) } });
    });
    return { email: user.email, token };
  },
  async resetPassword(token: string, password: string) {
    const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash: hashToken(token) } });
    if (!record || record.usedAt || record.expiresAt <= new Date()) throw unauthorized("Password reset link is invalid or expired");
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.$transaction(async (tx) => {
      const claimed = await tx.passwordResetToken.updateMany({ where: { id: record.id, usedAt: null, expiresAt: { gt: new Date() } }, data: { usedAt: new Date() } });
      if (claimed.count !== 1) throw unauthorized("Password reset link has already been used");
      await tx.user.update({ where: { id: record.userId }, data: { passwordHash } });
      await tx.refreshToken.updateMany({ where: { userId: record.userId, revokedAt: null }, data: { revokedAt: new Date() } });
    });
  },
  async googleSignIn(idToken: string, meta?: { userAgent?: string; ipAddress?: string }) {
    if (!googleClient || !env.GOOGLE_CLIENT_ID) throw new Error("Google sign-in is not configured");
    const ticket = await googleClient.verifyIdToken({ idToken, audience: env.GOOGLE_CLIENT_ID });
    const payload = ticket.getPayload();
    if (!payload?.email || !payload.email_verified) throw unauthorized("Google account email is not verified");
    const user = await prisma.user.upsert({
      where: { email: payload.email.toLowerCase() },
      update: { googleId: payload.sub },
      create: { email: payload.email.toLowerCase(), name: payload.name || "New customer", googleId: payload.sub, emailVerifiedAt: new Date(), cart: { create: {} }, wishlist: { create: {} } },
      select: { id: true, name: true, email: true, role: true },
    });
    if (user.role !== "USER" && user.role !== "ADMIN" && user.role !== "SELLER") throw notFound();
    return issueTokens(user, meta);
  },
};
