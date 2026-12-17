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
const addressSchema = z.object({
  label: z.string().trim().min(2).max(30).default("Home"), fullName: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(/^[0-9+ -]{8,18}$/), line1: z.string().trim().min(4).max(180), line2: z.string().trim().max(180).optional(),
  landmark: z.string().trim().max(100).optional(), city: z.string().trim().min(2).max(80), state: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().regex(/^[0-9A-Za-z -]{4,12}$/), country: z.string().trim().min(2).max(56).default("India"), isDefault: z.boolean().default(false),
}).strict();

router.get("/me", asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id }, select: { id: true, name: true, email: true, phone: true, role: true, emailVerifiedAt: true, createdAt: true } });
  if (!user) throw notFound("Account not found");
  res.json({ success: true, data: user });
}));
router.patch("/me", validate(z.object({ name: z.string().trim().min(2).max(80).optional(), phone: z.string().trim().regex(/^[0-9+ -]{8,18}$/).nullable().optional() }).strict()), asyncHandler(async (req, res) => {
  const user = await prisma.user.update({ where: { id: req.user!.id }, data: req.body, select: { id: true, name: true, email: true, phone: true, role: true } });
  res.json({ success: true, data: user });
}));
router.get("/addresses", asyncHandler(async (req, res) => {
  const addresses = await prisma.address.findMany({ where: { userId: req.user!.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] });
  res.json({ success: true, data: addresses });
}));
router.post("/addresses", validate(addressSchema), asyncHandler(async (req, res) => {
  const data = req.body as z.infer<typeof addressSchema>;
  const address = await prisma.$transaction(async (tx) => {
    if (data.isDefault) await tx.address.updateMany({ where: { userId: req.user!.id }, data: { isDefault: false } });
    const count = await tx.address.count({ where: { userId: req.user!.id } });
    return tx.address.create({ data: { ...data, userId: req.user!.id, isDefault: data.isDefault || count === 0 } });
  });
  res.status(201).json({ success: true, data: address });
}));
router.patch("/addresses/:id", validate(z.object({ id: z.string().cuid() }), "params"), validate(addressSchema.partial()), asyncHandler(async (req, res) => {
  const existing = await prisma.address.findFirst({ where: { id: routeParam(req, "id"), userId: req.user!.id } });
  if (!existing) throw notFound("Address not found");
  const address = await prisma.$transaction(async (tx) => {
    if (req.body.isDefault) await tx.address.updateMany({ where: { userId: req.user!.id }, data: { isDefault: false } });
    return tx.address.update({ where: { id: existing.id }, data: req.body });
  });
  res.json({ success: true, data: address });
}));
router.delete("/addresses/:id", validate(z.object({ id: z.string().cuid() }), "params"), asyncHandler(async (req, res) => {
  const result = await prisma.address.deleteMany({ where: { id: routeParam(req, "id"), userId: req.user!.id } });
  if (!result.count) throw notFound("Address not found");
  res.json({ success: true });
}));
router.get("/recently-viewed", asyncHandler(async (req, res) => {
  const views = await prisma.productView.findMany({
    where: { userId: req.user!.id, product: { isActive: true } },
    orderBy: { viewedAt: "desc" }, take: 30,
    include: { product: { include: { images: { take: 1, orderBy: { sortOrder: "asc" } }, category: { select: { name: true } }, brand: { select: { name: true } } } } },
  });
  const seen = new Set<string>();
  const items = views.flatMap((view) => {
    if (seen.has(view.productId)) return [];
    seen.add(view.productId);
    return [{ ...view.product, viewedAt: view.viewedAt }];
  }).slice(0, 8);
  res.json({ success: true, data: items });
}));
router.get("/notifications", asyncHandler(async (req, res) => {
  const items = await prisma.notification.findMany({ where: { userId: req.user!.id }, orderBy: { createdAt: "desc" }, take: 50 });
  res.json({ success: true, data: items });
}));
router.patch("/notifications/:id/read", validate(z.object({ id: z.string().cuid() }), "params"), asyncHandler(async (req, res) => {
  await prisma.notification.updateMany({ where: { id: routeParam(req, "id"), userId: req.user!.id }, data: { readAt: new Date() } });
  res.json({ success: true });
}));
export default router;
