import crypto from "node:crypto";
import { PaymentStatus, OrderStatus } from "@prisma/client";
import { env } from "../../config/env";
import { prisma } from "../../lib/prisma";
import { badRequest, forbidden, notFound } from "../../utils/errors";

export const paymentsService = {
  async createIntent(userId: string, orderId: string) {
    const order = await prisma.order.findUnique({ where: { id: orderId }, include: { payments: true } });
    if (!order) throw notFound("Order not found");
    if (order.userId !== userId) throw forbidden();
    if (order.status === OrderStatus.CANCELLED) throw badRequest("Cancelled orders cannot be paid");
    if (order.paymentStatus !== PaymentStatus.PENDING) throw badRequest("This order is not awaiting payment");
    if (order.paymentMethod === "COD") throw badRequest("Cash on delivery does not require an online payment session");
    const payment = order.payments.find((item) => item.status === PaymentStatus.PENDING);
    if (!payment) throw notFound("Pending payment record not found");
    if (order.paymentMethod === "RAZORPAY") {
      if (payment.providerOrderId) return { provider: "RAZORPAY", keyId: env.RAZORPAY_KEY_ID, providerOrderId: payment.providerOrderId, amount: Math.round(Number(order.total) * 100), currency: "INR" };
      if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) throw new Error("Razorpay is not configured on the server");
      const response = await fetch("https://api.razorpay.com/v1/orders", { method: "POST", headers: { Authorization: `Basic ${Buffer.from(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`).toString("base64")}`, "Content-Type": "application/json" }, body: JSON.stringify({ amount: Math.round(Number(order.total) * 100), currency: "INR", receipt: order.orderNumber, notes: { orderId: order.id } }) });
      if (!response.ok) throw new Error("Razorpay could not create a payment order");
      const payload = await response.json() as { id: string };
      await prisma.payment.update({ where: { id: payment.id }, data: { providerOrderId: payload.id, providerPayload: payload } });
      return { provider: "RAZORPAY", keyId: env.RAZORPAY_KEY_ID, providerOrderId: payload.id, amount: Math.round(Number(order.total) * 100), currency: "INR" };
    }
    const prior = payment.providerPayload as { url?: string } | null;
    if (payment.providerOrderId && prior?.url) return { provider: "STRIPE", checkoutUrl: prior.url, providerOrderId: payment.providerOrderId };
    if (!env.STRIPE_SECRET_KEY) throw new Error("Stripe is not configured on the server");
    const params = new URLSearchParams({ mode: "payment", success_url: `${env.WEB_URL}/orders/${order.id}?payment=success`, cancel_url: `${env.WEB_URL}/orders/${order.id}?payment=cancelled`, "line_items[0][price_data][currency]": "inr", "line_items[0][price_data][product_data][name]": `SuperNova order ${order.orderNumber}`, "line_items[0][price_data][unit_amount]": String(Math.round(Number(order.total) * 100)), "line_items[0][quantity]": "1", "metadata[orderId]": order.id });
    const response = await fetch("https://api.stripe.com/v1/checkout/sessions", { method: "POST", headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, "Content-Type": "application/x-www-form-urlencoded" }, body: params });
    if (!response.ok) throw new Error("Stripe could not create a checkout session");
    const payload = await response.json() as { id: string; url: string };
    await prisma.payment.update({ where: { id: payment.id }, data: { providerOrderId: payload.id, providerPayload: { id: payload.id, url: payload.url } } });
    return { provider: "STRIPE", checkoutUrl: payload.url, providerOrderId: payload.id };
  },
  verifyWebhook(provider: "RAZORPAY" | "STRIPE", rawBody: Buffer, signature: string | undefined): boolean {
    if (!signature || !rawBody) return false;
    let expected: string;
    if (provider === "RAZORPAY") {
      if (!env.RAZORPAY_WEBHOOK_SECRET) return false;
      expected = crypto.createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET).update(rawBody).digest("hex");
    } else {
      if (!env.STRIPE_WEBHOOK_SECRET) return false;
      const parts = signature.split(",").map((part) => part.trim().split("="));
      const timestamp = parts.find(([key]) => key === "t")?.[1];
      const signatures = parts.filter(([key]) => key === "v1").map(([, value]) => value).filter((value): value is string => typeof value === "string" && value.length > 0);
      if (!timestamp || !/^\d+$/.test(timestamp) || !signatures.length || Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp)) > 300) return false;
      expected = crypto.createHmac("sha256", env.STRIPE_WEBHOOK_SECRET).update(`${timestamp}.${rawBody.toString("utf8")}`).digest("hex");
      const expectedBytes = Buffer.from(expected, "hex");
      return signatures.some((value) => { try { const candidate = Buffer.from(value, "hex"); return candidate.length === expectedBytes.length && crypto.timingSafeEqual(candidate, expectedBytes); } catch { return false; } });
    }
    try { const a = Buffer.from(expected, "hex"); const b = Buffer.from(signature, "hex"); return a.length === b.length && crypto.timingSafeEqual(a, b); } catch { return false; }
  },
  async processWebhook(provider: "RAZORPAY" | "STRIPE", event: Record<string, any>) {
    let orderId: string | undefined; let providerPaymentId: string | undefined; let captured = false;
    if (provider === "RAZORPAY") { const entity = event.payload?.payment?.entity; orderId = entity?.notes?.orderId; providerPaymentId = entity?.id; captured = event.event === "payment.captured"; }
    else { const session = event.data?.object; orderId = session?.metadata?.orderId; providerPaymentId = session?.payment_intent || session?.id; captured = event.type === "checkout.session.completed" || event.type === "payment_intent.succeeded"; }
    if (!orderId || !captured) return;
    await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id: orderId } });
      if (!order) return;
      const changed = await tx.payment.updateMany({ where: { orderId, provider, status: { in: [PaymentStatus.PENDING, PaymentStatus.FAILED] } }, data: { status: PaymentStatus.PAID, providerPaymentId, paidAt: new Date(), providerPayload: event, ...(order.status === OrderStatus.CANCELLED ? { refundStatus: "PENDING" as const } : {}) } });
      if (!changed.count) return;
      if (order.status === OrderStatus.CANCELLED) {
        await tx.order.update({ where: { id: orderId }, data: { paymentStatus: PaymentStatus.REFUND_PENDING } });
        await tx.notification.create({ data: { userId: order.userId, type: "SYSTEM", title: "Payment needs a refund review", body: `A payment arrived after order ${order.orderNumber} was cancelled. Support will review the refund.`, href: `/orders/${order.id}` } });
        return;
      }
      await tx.order.updateMany({ where: { id: orderId, status: { not: OrderStatus.CANCELLED }, paymentStatus: { not: PaymentStatus.PAID } }, data: { paymentStatus: PaymentStatus.PAID, status: OrderStatus.CONFIRMED } });
    });
  },
};
