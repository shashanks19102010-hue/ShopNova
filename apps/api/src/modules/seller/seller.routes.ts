import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { authenticate, requireRole } from "../../middleware/auth";
import { validate } from "../../middleware/validate";
import { asyncHandler } from "../../utils/async-handler";
import { conflict } from "../../utils/errors";
const router = Router();
router.post("/register", authenticate, validate(z.object({ storeName: z.string().trim().min(3).max(80), slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), description: z.string().max(1000).optional() })), asyncHandler(async (req, res) => {
  const existing = await prisma.sellerProfile.findUnique({ where: { userId: req.user!.id } });
  if (existing) throw conflict("Seller application already exists");
  const seller = await prisma.sellerProfile.create({ data: { userId: req.user!.id, ...req.body } });
  await prisma.user.update({ where: { id: req.user!.id }, data: { role: "SELLER" } });
  res.status(201).json({ success: true, data: seller, message: "Seller profile created. Products require admin approval before publishing." });
}));
router.get("/me", authenticate, requireRole("SELLER", "ADMIN"), asyncHandler(async (req, res) => {
  const seller = await prisma.sellerProfile.findUnique({ where: { userId: req.user!.id }, include: { products: { take: 10, orderBy: { createdAt: "desc" } } } });
  res.json({ success: true, data: seller });
}));
export default router;
