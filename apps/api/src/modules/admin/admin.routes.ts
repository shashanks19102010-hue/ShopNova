import { routeParam } from "../../utils/route-param";
import { Router } from "express";
import crypto from "node:crypto";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { authenticate, requireRole } from "../../middleware/auth";
import { validate } from "../../middleware/validate";
import { asyncHandler } from "../../utils/async-handler";
import { badRequest, notFound } from "../../utils/errors";
import { env } from "../../config/env";
const router = Router();
router.use(authenticate, requireRole("ADMIN"));

router.post("/uploads/signature", validate(z.object({ folder: z.string().trim().regex(/^supernova\/(products|banners|reviews)$/) })), asyncHandler(async (req, res) => {
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) throw badRequest("Cloudinary image storage is not configured on the server");
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = req.body.folder as string;
  const signature = crypto.createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`).digest("hex");
  res.json({ success: true, data: { cloudName: env.CLOUDINARY_CLOUD_NAME, apiKey: env.CLOUDINARY_API_KEY, timestamp, folder, signature } });
}));

router.get("/dashboard", asyncHandler(async (_req, res) => {
  const [users, products, orders, revenue, recentOrders, lowStock] = await Promise.all([
    prisma.user.count(), prisma.product.count({ where: { isActive: true } }), prisma.order.count(),
    prisma.order.aggregate({ where: { paymentStatus: "PAID", status: { not: "CANCELLED" } }, _sum: { total: true } }),
    prisma.order.findMany({ take: 8, orderBy: { createdAt: "desc" }, select: { id: true, orderNumber: true, status: true, total: true, createdAt: true, user: { select: { name: true, email: true } } } }),
    prisma.product.count({ where: { isActive: true, stock: { lte: 5 } } }),
  ]);
  res.json({ success: true, data: { users, products, orders, revenue: Number(revenue._sum.total ?? 0), lowStock, recentOrders } });
}));

const productInput = z.object({
  title: z.string().trim().min(3).max(180), slug: z.string().trim().min(3).max(200).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  sku: z.string().trim().min(3).max(80), description: z.string().min(20), price: z.number().positive(), compareAtPrice: z.number().positive().optional(),
  stock: z.number().int().min(0), discountPct: z.number().int().min(0).max(95).default(0), categoryId: z.string().cuid(), subCategoryId: z.string().cuid().optional(), brandId: z.string().cuid().optional(),
  isFeatured: z.boolean().default(false), isActive: z.boolean().default(true), imageUrls: z.array(z.string().url()).max(12).default([]),
}).strict();
router.get("/products", asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const [items, total] = await Promise.all([prisma.product.findMany({ skip: (page - 1) * 20, take: 20, orderBy: { createdAt: "desc" }, include: { images: true, category: true, brand: true } }), prisma.product.count()]);
  res.json({ success: true, data: { items, total, page } });
}));
router.post("/products", validate(productInput), asyncHandler(async (req, res) => {
  const { imageUrls, price, compareAtPrice, ...input } = req.body as z.infer<typeof productInput>;
  const product = await prisma.product.create({ data: { ...input, price: new Prisma.Decimal(price), compareAtPrice: compareAtPrice ? new Prisma.Decimal(compareAtPrice) : undefined, publishedAt: new Date(), images: { create: imageUrls.map((url, index) => ({ url, sortOrder: index, isPrimary: index === 0 })) } } });
  res.status(201).json({ success: true, data: product });
}));
router.patch("/products/:id", validate(z.object({ id: z.string().cuid() }), "params"), validate(productInput.partial()), asyncHandler(async (req, res) => {
  const { imageUrls, price, compareAtPrice, ...input } = req.body as z.infer<typeof productInput>;
  const product = await prisma.product.update({ where: { id: routeParam(req, "id") }, data: { ...input, ...(price !== undefined ? { price: new Prisma.Decimal(price) } : {}), ...(compareAtPrice !== undefined ? { compareAtPrice: new Prisma.Decimal(compareAtPrice) } : {}) } });
  if (imageUrls) { await prisma.productImage.deleteMany({ where: { productId: product.id } }); await prisma.productImage.createMany({ data: imageUrls.map((url, index) => ({ productId: product.id, url, sortOrder: index, isPrimary: index === 0 })) }); }
  res.json({ success: true, data: product });
}));
router.delete("/products/:id", validate(z.object({ id: z.string().cuid() }), "params"), asyncHandler(async (req, res) => {
  const result = await prisma.product.updateMany({ where: { id: routeParam(req, "id") }, data: { isActive: false } });
  if (!result.count) throw notFound("Product not found");
  res.json({ success: true });
}));
router.get("/payments/refunds", asyncHandler(async (_req, res) => {
  const refunds = await prisma.payment.findMany({ where: { refundStatus: "PENDING" }, include: { order: { select: { id: true, orderNumber: true, user: { select: { name: true, email: true } } } } }, orderBy: { updatedAt: "asc" } });
  res.json({ success: true, data: refunds });
}));
router.patch("/payments/:id/refund", validate(z.object({ id: z.string().cuid() }), "params"), validate(z.object({ providerRefundId: z.string().trim().min(3).max(160) })), asyncHandler(async (req, res) => {
  const payment = await prisma.payment.findUnique({ where: { id: routeParam(req, "id") }, include: { order: true } });
  if (!payment || payment.refundStatus !== "PENDING") throw notFound("Pending refund record not found");
  const updated = await prisma.$transaction(async (tx) => {
    const result = await tx.payment.update({ where: { id: payment.id }, data: { status: "REFUNDED", refundStatus: "PROCESSED", refundProviderId: req.body.providerRefundId } });
    await tx.order.update({ where: { id: payment.orderId }, data: { paymentStatus: "REFUNDED" } });
    return result;
  });
  res.json({ success: true, data: updated, message: "Refund recorded. Confirm the provider refund was completed before using this endpoint." });
}));

router.get("/orders", asyncHandler(async (_req, res) => {
  const orders = await prisma.order.findMany({ take: 100, include: { user: { select: { name: true, email: true } }, items: true }, orderBy: { createdAt: "desc" } });
  res.json({ success: true, data: orders });
}));
router.patch("/orders/:id/status", validate(z.object({ id: z.string().cuid() }), "params"), validate(z.object({ status: z.enum(["CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"]) })), asyncHandler(async (req, res) => {
  const order = await prisma.order.findUnique({ where: { id: routeParam(req, "id") } });
  if (!order) throw notFound("Order not found");
  if (order.status === "CANCELLED" || order.status === "DELIVERED") throw badRequest("This order is already in a final state");
  const updated = await prisma.$transaction(async (tx) => {
    const deliveredAt = req.body.status === "DELIVERED" ? new Date() : undefined;
    const next = await tx.order.update({ where: { id: order.id }, data: { status: req.body.status, ...(deliveredAt ? { deliveredAt, ...(order.paymentMethod === "COD" ? { paymentStatus: "PAID" as const } : {}) } : {}) } });
    if (deliveredAt && order.paymentMethod === "COD") await tx.payment.updateMany({ where: { orderId: order.id, status: "PENDING" }, data: { status: "PAID", paidAt: deliveredAt } });
    await tx.notification.create({ data: { userId: order.userId, type: "ORDER_UPDATE", title: "Order status updated", body: `Order ${order.orderNumber}: ${req.body.status.toLowerCase().replaceAll("_", " ")}.`, href: `/orders/${order.id}` } });
    return next;
  });
  res.json({ success: true, data: updated });
}));
router.get("/users", asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const [users, total] = await Promise.all([prisma.user.findMany({ skip: (page - 1) * 25, take: 25, select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true }, orderBy: { createdAt: "desc" } }), prisma.user.count()]);
  res.json({ success: true, data: { users, total, page } });
}));
router.patch("/users/:id/role", validate(z.object({ id: z.string().cuid() }), "params"), validate(z.object({ role: z.enum(["USER", "ADMIN", "SELLER"]) })), asyncHandler(async (req, res) => {
  if (routeParam(req, "id") === req.user!.id && req.body.role !== "ADMIN") throw badRequest("You cannot remove your own admin role");
  const user = await prisma.user.update({ where: { id: routeParam(req, "id") }, data: { role: req.body.role }, select: { id: true, name: true, email: true, role: true } });
  res.json({ success: true, data: user });
}));

const categoryInput = z.object({ name: z.string().trim().min(2).max(80), slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), description: z.string().max(500).optional(), imageUrl: z.string().url().optional(), sortOrder: z.number().int().default(0), isActive: z.boolean().default(true) });
router.get("/categories", asyncHandler(async (_req, res) => { res.json({ success: true, data: await prisma.category.findMany({ orderBy: { sortOrder: "asc" }, include: { subCategories: true } }) }); }));
router.post("/categories", validate(categoryInput), asyncHandler(async (req, res) => { const category = await prisma.category.create({ data: req.body }); res.status(201).json({ success: true, data: category }); }));
router.patch("/categories/:id", validate(z.object({ id: z.string().cuid() }), "params"), validate(categoryInput.partial()), asyncHandler(async (req, res) => { const category = await prisma.category.update({ where: { id: routeParam(req, "id") }, data: req.body }); res.json({ success: true, data: category }); }));
router.delete("/categories/:id", validate(z.object({ id: z.string().cuid() }), "params"), asyncHandler(async (req, res) => { const result = await prisma.category.updateMany({ where: { id: routeParam(req, "id") }, data: { isActive: false } }); if (!result.count) throw notFound("Category not found"); res.json({ success: true }); }));

const subCategoryInput = z.object({ categoryId: z.string().cuid(), name: z.string().trim().min(2).max(80), slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), isActive: z.boolean().default(true) }).strict();
router.get("/subcategories", asyncHandler(async (_req, res) => { res.json({ success: true, data: await prisma.subCategory.findMany({ include: { category: { select: { id: true, name: true } } }, orderBy: [{ category: { sortOrder: "asc" } }, { name: "asc" }] }) }); }));
router.post("/subcategories", validate(subCategoryInput), asyncHandler(async (req, res) => { const subCategory = await prisma.subCategory.create({ data: req.body }); res.status(201).json({ success: true, data: subCategory }); }));
router.patch("/subcategories/:id", validate(z.object({ id: z.string().cuid() }), "params"), validate(subCategoryInput.partial()), asyncHandler(async (req, res) => { const subCategory = await prisma.subCategory.update({ where: { id: routeParam(req, "id") }, data: req.body }); res.json({ success: true, data: subCategory }); }));
router.delete("/subcategories/:id", validate(z.object({ id: z.string().cuid() }), "params"), asyncHandler(async (req, res) => { const result = await prisma.subCategory.updateMany({ where: { id: routeParam(req, "id") }, data: { isActive: false } }); if (!result.count) throw notFound("Subcategory not found"); res.json({ success: true }); }));

const brandInput = z.object({ name: z.string().trim().min(2).max(80), slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), logoUrl: z.string().url().optional(), isActive: z.boolean().default(true) });
router.get("/brands", asyncHandler(async (_req, res) => { res.json({ success: true, data: await prisma.brand.findMany({ orderBy: { name: "asc" } }) }); }));
router.post("/brands", validate(brandInput), asyncHandler(async (req, res) => { const brand = await prisma.brand.create({ data: req.body }); res.status(201).json({ success: true, data: brand }); }));
router.patch("/brands/:id", validate(z.object({ id: z.string().cuid() }), "params"), validate(brandInput.partial()), asyncHandler(async (req, res) => { const brand = await prisma.brand.update({ where: { id: routeParam(req, "id") }, data: req.body }); res.json({ success: true, data: brand }); }));

const couponInput = z.object({ code: z.string().trim().min(3).max(40).transform((value) => value.toUpperCase()), description: z.string().max(180).optional(), discountType: z.enum(["PERCENT", "FIXED"]), discountValue: z.number().positive(), maxDiscount: z.number().positive().optional(), minOrderAmount: z.number().nonnegative().default(0), usageLimit: z.number().int().positive().optional(), perUserLimit: z.number().int().positive().default(1), startsAt: z.coerce.date().default(() => new Date()), expiresAt: z.coerce.date(), isActive: z.boolean().default(true) }).strict();
router.get("/coupons", asyncHandler(async (_req, res) => { res.json({ success: true, data: await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } }) }); }));
router.post("/coupons", validate(couponInput), asyncHandler(async (req, res) => { const data = req.body as z.infer<typeof couponInput>; if (data.expiresAt <= data.startsAt) throw badRequest("Coupon expiry must be after its start date"); const coupon = await prisma.coupon.create({ data: { ...data, discountValue: new Prisma.Decimal(data.discountValue), maxDiscount: data.maxDiscount ? new Prisma.Decimal(data.maxDiscount) : undefined, minOrderAmount: new Prisma.Decimal(data.minOrderAmount) } }); res.status(201).json({ success: true, data: coupon }); }));
router.patch("/coupons/:id", validate(z.object({ id: z.string().cuid() }), "params"), validate(couponInput.partial()), asyncHandler(async (req, res) => { const data = req.body as Partial<z.infer<typeof couponInput>>; const coupon = await prisma.coupon.update({ where: { id: routeParam(req, "id") }, data: { ...data, ...(data.discountValue !== undefined ? { discountValue: new Prisma.Decimal(data.discountValue) } : {}), ...(data.maxDiscount !== undefined ? { maxDiscount: new Prisma.Decimal(data.maxDiscount) } : {}), ...(data.minOrderAmount !== undefined ? { minOrderAmount: new Prisma.Decimal(data.minOrderAmount) } : {}) } }); res.json({ success: true, data: coupon }); }));

const bannerInput = z.object({ title: z.string().trim().min(2).max(120), subtitle: z.string().max(200).optional(), imageUrl: z.string().url(), href: z.string().max(300).optional(), placement: z.enum(["HOME_HERO", "HOME_STRIP", "CATEGORY"]).default("HOME_HERO"), sortOrder: z.number().int().default(0), startsAt: z.coerce.date().optional(), endsAt: z.coerce.date().optional(), isActive: z.boolean().default(true) }).strict();
router.get("/banners", asyncHandler(async (_req, res) => { res.json({ success: true, data: await prisma.banner.findMany({ orderBy: [{ placement: "asc" }, { sortOrder: "asc" }] }) }); }));
router.post("/banners", validate(bannerInput), asyncHandler(async (req, res) => { const banner = await prisma.banner.create({ data: req.body }); res.status(201).json({ success: true, data: banner }); }));
router.patch("/banners/:id", validate(z.object({ id: z.string().cuid() }), "params"), validate(bannerInput.partial()), asyncHandler(async (req, res) => { const banner = await prisma.banner.update({ where: { id: routeParam(req, "id") }, data: req.body }); res.json({ success: true, data: banner }); }));
router.delete("/banners/:id", validate(z.object({ id: z.string().cuid() }), "params"), asyncHandler(async (req, res) => { await prisma.banner.delete({ where: { id: routeParam(req, "id") } }); res.json({ success: true }); }));

router.patch("/inventory/:productId", validate(z.object({ productId: z.string().cuid() }), "params"), validate(z.object({ quantity: z.number().int().min(0), note: z.string().max(200).optional() })), asyncHandler(async (req, res) => {
  const product = await prisma.product.findUnique({ where: { id: routeParam(req, "productId") }, select: { id: true, stock: true } });
  if (!product) throw notFound("Product not found");
  const delta = req.body.quantity - product.stock;
  const updated = await prisma.$transaction(async (tx) => {
    const value = await tx.product.update({ where: { id: product.id }, data: { stock: req.body.quantity } });
    await tx.inventoryMovement.create({ data: { productId: product.id, type: "ADJUSTMENT", quantity: delta, note: req.body.note || "Admin inventory adjustment" } });
    return value;
  });
  res.json({ success: true, data: updated });
}));

export default router;
