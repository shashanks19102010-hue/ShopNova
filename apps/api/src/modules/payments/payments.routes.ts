import { routeParam } from "../../utils/route-param";
import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../../middleware/auth";
import { validate } from "../../middleware/validate";
import { asyncHandler } from "../../utils/async-handler";
import { paymentsService } from "./payments.service";
import type { Request, Response } from "express";
type RawBodyRequest = Request & { rawBody?: Buffer };
const router = Router();
router.post("/:orderId/intent", authenticate, validate(z.object({ orderId: z.string().cuid() }), "params"), asyncHandler(async (req, res) => {
  const intent = await paymentsService.createIntent(req.user!.id, routeParam(req, "orderId"));
  res.status(201).json({ success: true, data: intent });
}));
router.post("/webhooks/:provider", asyncHandler(async (req: RawBodyRequest, res: Response) => {
  const provider = String(routeParam(req, "provider")).toUpperCase();
  if (provider !== "RAZORPAY" && provider !== "STRIPE") return res.status(404).json({ success: false });
  const signature = provider === "RAZORPAY" ? req.header("x-razorpay-signature") : req.header("stripe-signature");
  if (!paymentsService.verifyWebhook(provider, req.rawBody ?? Buffer.alloc(0), signature)) return res.status(400).json({ success: false, error: "Invalid webhook signature" });
  await paymentsService.processWebhook(provider, req.body);
  res.json({ received: true });
}));
export default router;
