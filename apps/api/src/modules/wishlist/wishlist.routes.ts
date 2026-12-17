import { routeParam } from "../../utils/route-param";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { authenticate } from "../../middleware/auth";
import { validate } from "../../middleware/validate";
import { asyncHandler } from "../../utils/async-handler";
import { notFound } from "../../utils/errors";
const router = Router();
router.use(authenticate);
router.get("/", asyncHandler(async (req, res) => {
  const wishlist = await prisma.wishlist.upsert({ where: { userId: req.user!.id }, create: { userId: req.user!.id }, update: {}, include: { items: { include: { product: { include: { images: { take: 1, orderBy: { sortOrder: "asc" } } } } }, orderBy: { createdAt: "desc" } } } });
  res.json({ success: true, data: wishlist });
}));
router.post("/:productId", validate(z.object({ productId: z.string().cuid() }), "params"), asyncHandler(async (req, res) => {
  const product = await prisma.product.findFirst({ where: { id: routeParam(req, "productId"), isActive: true } });
  if (!product) throw notFound("Product not found");
  const wishlist = await prisma.wishlist.upsert({ where: { userId: req.user!.id }, create: { userId: req.user!.id }, update: {} });
  await prisma.wishlistItem.upsert({ where: { wishlistId_productId: { wishlistId: wishlist.id, productId: product.id } }, create: { wishlistId: wishlist.id, productId: product.id }, update: {} });
  res.status(201).json({ success: true });
}));
router.delete("/:productId", validate(z.object({ productId: z.string().cuid() }), "params"), asyncHandler(async (req, res) => {
  await prisma.wishlistItem.deleteMany({ where: { productId: routeParam(req, "productId"), wishlist: { userId: req.user!.id } } });
  res.json({ success: true });
}));
export default router;
