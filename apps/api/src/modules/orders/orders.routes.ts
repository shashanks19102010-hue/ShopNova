import { routeParam } from "../../utils/route-param";
import { Router } from "express";
import { z } from "zod";
import { checkoutSchema } from "@supernova/shared";
import { authenticate } from "../../middleware/auth";
import { validate } from "../../middleware/validate";
import { asyncHandler } from "../../utils/async-handler";
import { ordersController } from "./orders.controller";
import { prisma } from "../../lib/prisma";
import { badRequest, notFound } from "../../utils/errors";
const router = Router();
router.use(authenticate);
router.post("/", validate(checkoutSchema), asyncHandler(ordersController.create));
router.get("/", asyncHandler(ordersController.list));
router.get("/:id", validate(z.object({ id: z.string().cuid() }), "params"), asyncHandler(ordersController.get));
router.post("/:id/cancel", validate(z.object({ id: z.string().cuid() }), "params"), asyncHandler(ordersController.cancel));
router.post("/:id/return", validate(z.object({ id: z.string().cuid() }), "params"), validate(z.object({ reason: z.string().trim().min(10).max(1000) })), asyncHandler(async (req, res) => {
  const order = await prisma.order.findFirst({ where: { id: routeParam(req, "id"), userId: req.user!.id }, include: { returnRequest: true } });
  if (!order) throw notFound("Order not found");
  if (order.status !== "DELIVERED" || !order.deliveredAt || Date.now() - order.deliveredAt.getTime() > 7 * 24 * 60 * 60 * 1000) throw badRequest("Return requests are available for seven days after delivery");
  if (order.returnRequest) throw badRequest("A return request already exists for this order");
  const result = await prisma.$transaction(async (tx) => {
    const request = await tx.returnRequest.create({ data: { orderId: order.id, userId: req.user!.id, reason: req.body.reason } });
    await tx.order.update({ where: { id: order.id }, data: { status: "RETURN_REQUESTED" } });
    return request;
  });
  res.status(201).json({ success: true, data: result });
}));
export default router;
