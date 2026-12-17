import crypto from "node:crypto";
import { paymentsService } from "../src/modules/payments/payments.service";
describe("payment webhook signature verification", () => {
  const body = Buffer.from(JSON.stringify({ id: "evt_supernova_test", type: "payment.captured" }));
  it("accepts a valid Razorpay webhook signature", () => {
    const signature = crypto.createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!).update(body).digest("hex");
    expect(paymentsService.verifyWebhook("RAZORPAY", body, signature)).toBe(true);
  });
  it("rejects an invalid Razorpay signature", () => { expect(paymentsService.verifyWebhook("RAZORPAY", body, "00".repeat(32))).toBe(false); });
  it("accepts a current Stripe signature and rejects a stale timestamp", () => {
    const timestamp = Math.floor(Date.now() / 1000);
    const digest = crypto.createHmac("sha256", process.env.STRIPE_WEBHOOK_SECRET!).update(`${timestamp}.${body.toString("utf8")}`).digest("hex");
    expect(paymentsService.verifyWebhook("STRIPE", body, `t=${timestamp},v1=${digest}`)).toBe(true);
    expect(paymentsService.verifyWebhook("STRIPE", body, `t=${timestamp - 301},v1=${digest}`)).toBe(false);
  });
  it("rejects missing signatures", () => { expect(paymentsService.verifyWebhook("STRIPE", body, undefined)).toBe(false); });
});
