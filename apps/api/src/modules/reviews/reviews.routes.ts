import { routeParam } from "../../utils/route-param";
import { Router } from "express";
import { prisma } from "../../lib/prisma";
import { authenticate } from "../../middleware/auth";
import { validate } from "../../middleware/validate";
import { asyncHandler } from "../../utils/async-handler";
import { reviewSchema } from "@supernova/shared";
import { badRequest, notFound } from "../../utils/errors";
const router = Router();
router.get("/product/:slug", asyncHandler(async (req, res) => {
  const product = await prisma.product.findUnique({ where: { slug: routeParam(req, "slug") }, select: { id: true } });
  if (!product) throw notFound("Product not found");
  const reviews = await prisma.review.findMany({ where: { productId: product.id, isPublished: true }, include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 30 });
  res.json({ success: true, data: reviews });
}));
router.post("/", authenticate, validate(reviewSchema), asyncHandler(async (req, res) => {
  const { productId, rating, title, comment, imageUrls } = req.body;
  const hasPurchased = await prisma.orderItem.findFirst({ where: { productId, order: { userId: req.user!.id, status: "DELIVERED" } } });
  if (!hasPurchased) throw badRequest("Reviews are available after a delivered purchase");
  const existing = await prisma.review.findUnique({ where: { userId_productId: { userId: req.user!.id, productId } } });
  const review = existing ? await prisma.review.update({ where: { id: existing.id }, data: { rating, title, comment, imageUrls, isVerifiedPurchase: true } }) : await prisma.review.create({ data: { userId: req.user!.id, productId, rating, title, comment, imageUrls, isVerifiedPurchase: true } });
  const aggregate = await prisma.review.aggregate({ where: { productId, isPublished: true }, _avg: { rating: true }, _count: { _all: true } });
  await prisma.product.update({ where: { id: productId }, data: { ratingAverage: aggregate._avg.rating ?? 0, reviewCount: aggregate._count._all } });
  res.status(existing ? 200 : 201).json({ success: true, data: review });
}));
export default router;
