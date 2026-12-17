import "dotenv/config";
import { OrderStatus, PaymentStatus, PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const cutoff = new Date(Date.now() - 30 * 60 * 1000);
  const pending = await prisma.order.findMany({ where: { status: OrderStatus.PENDING, paymentStatus: PaymentStatus.PENDING, paymentMethod: { not: "COD" }, createdAt: { lt: cutoff } }, include: { items: true } });
  let expired = 0;
  for (const order of pending) {
    const wasExpired = await prisma.$transaction(async (tx) => {
      const claimed = await tx.order.updateMany({ where: { id: order.id, status: OrderStatus.PENDING, paymentStatus: PaymentStatus.PENDING }, data: { status: OrderStatus.CANCELLED, paymentStatus: PaymentStatus.FAILED, cancelledAt: new Date() } });
      if (!claimed.count) return false;
      for (const item of order.items) {
        if (item.variantId) await tx.productVariant.update({ where: { id: item.variantId }, data: { stock: { increment: item.quantity } } });
        else await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
        await tx.inventoryMovement.create({ data: { productId: item.productId, variantId: item.variantId ?? undefined, type: "RETURN", quantity: item.quantity, note: `Payment timeout release for ${order.orderNumber}` } });
      }
      await tx.payment.updateMany({ where: { orderId: order.id, status: PaymentStatus.PENDING }, data: { status: PaymentStatus.FAILED } });
      await tx.notification.create({ data: { userId: order.userId, type: "ORDER_UPDATE", title: "Payment session expired", body: `Order ${order.orderNumber} expired because payment was not completed. Your reserved stock is available again.`, href: `/orders/${order.id}` } });
      return true;
    });
    if (wasExpired) expired += 1;
  }
  console.info(`Expired ${expired} unpaid order(s).`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(async () => { await prisma.$disconnect(); });
