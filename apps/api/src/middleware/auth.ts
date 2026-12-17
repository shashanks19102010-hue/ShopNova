import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { prisma } from "../lib/prisma";
import { unauthorized, forbidden } from "../utils/errors";

declare global {
  namespace Express {
    interface Request { user?: { id: string; role: "USER" | "ADMIN" | "SELLER"; email: string }; }
  }
}

export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.header("authorization");
    if (!header?.startsWith("Bearer ")) throw unauthorized();
    const token = header.slice(7);
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as { sub?: string; role?: "USER" | "ADMIN" | "SELLER"; email?: string };
    if (!payload.sub) throw unauthorized("Invalid access token");
    const user = await prisma.user.findUnique({ where: { id: payload.sub }, select: { id: true, role: true, email: true, isActive: true } });
    if (!user || !user.isActive) throw unauthorized("Account is unavailable");
    req.user = { id: user.id, role: user.role, email: user.email };
    next();
  } catch (error) {
    next(error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError ? unauthorized("Access token is invalid or expired") : error);
  }
}

// Attach an authenticated customer when a valid bearer token is present, but keep
// public catalogue pages accessible to anonymous visitors.
export async function optionalAuthenticate(req: Request, _res: Response, next: NextFunction) {
  const header = req.header("authorization");
  if (!header?.startsWith("Bearer ")) return next();
  try {
    const payload = jwt.verify(header.slice(7), env.JWT_ACCESS_SECRET) as { sub?: string };
    if (payload.sub) {
      const user = await prisma.user.findUnique({ where: { id: payload.sub }, select: { id: true, role: true, email: true, isActive: true } });
      if (user?.isActive) req.user = { id: user.id, role: user.role, email: user.email };
    }
  } catch {
    // Invalid or expired optional tokens simply behave as an anonymous visit.
  }
  next();
}

export function requireRole(...roles: Array<"ADMIN" | "SELLER" | "USER">) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(unauthorized());
    if (!roles.includes(req.user.role)) return next(forbidden());
    next();
  };
}
