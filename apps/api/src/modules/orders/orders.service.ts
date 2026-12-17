import crypto from "node:crypto";
import { PaymentMethod, OrderStatus, PaymentStatus, Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { badRequest, notFound, forbidden } from "../../utils/errors";
export const ordersService = {
  async create(userId: string, input: { addressId: string; couponCode?: string; paymentMethod: PaymentMethod; idempotencyKey?: string }) {
    if (input.idempotencyKey) {
      const existing = await prisma.order.findUnique({ where: { checkoutIdempotencyKey: input.idempotencyKey }, include: { items: true } });
      if (existing) {
        if (existing.userId !== userId) throw forbidden("This checkout key belongs to another account");
        return existing;
      }
    }
    try {
      return await prisma.$transaction(async (tx) => {
        const address = await tx.address.findFirst({ where: { id: input.addressId, userId } });
        if (!address) throw notFound("Delivery address not found");
        const cart = await tx.cart.findUnique({ where: { userId }, include: { items: { include: { product: { include: { images: { take: 1, orderBy: { sortOrder: "asc" } } } }, variant: true } } } });
        if (!cart?.items.length) throw badRequest("Your cart is empty");
        let subtotal = new Prisma.Decimal(0);
        for (const item of cart.items) {
          if (!item.product.isActive) throw badRequest(`${item.product.title} is no longer available`);
          const available = item.variant ? item.variant.stock : item.product.stock;
          if (available < item.quantity) throw badRequest(`${item.product.title} does not have enough stock`);
          const unitPrice = item.variant?.price ?? item.product.price;
          subtotal = subtotal.add(unitPrice.mul(item.quantity));
        }
        let discount = new Prisma.Decimal(0);
        let couponId: string | undefined;
        let couponCode: string | undefined;
        if (input.couponCode) {
          const code = input.couponCode.trim().toUpperCase();
          const coupon = await tx.coupon.findFirst({ where: { code, isActive: true, startsAt: { lte: new Date() }, expiresAt: { gt: new Date() } } });
          if (!coupon) throw badRequest("Coupon is invalid or expired");
          if (subtotal.lt(coupon.minOrderAmount)) throw badRequest(`Add items worth ₹${coupon.minOrderAmount} to use this coupon`);
          if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) throw badRequest("Coupon usage limit has been reached");
          const userUsage = await tx.couponRedemption.count({ where: { couponId: coupon.id, userId } });
          if (userUsage >= coupon.perUserLimit) throw badRequest("You have already used this coupon");
          discount = coupon.discountType === "FIXED" ? coupon.discountValue : subtotal.mul(coupon.discountValue).div(100);
          if (coupon.maxDiscount && discount.gt(coupon.maxDiscount)) discount = coupon.maxDiscount;
          if (discount.gt(subtotal)) discount = subtotal;
          couponId = coupon.id;
          couponCode = coupon.code;
        }
        const shippingFee = subtotal.sub(discount).gte(999) ? new Prisma.Decimal(0) : new Prisma.Decimal(49);
        const tax = new Prisma.Decimal(0);
        const total = subtotal.sub(discount).add(shippingFee).add(tax);
        const orderNumber = `SN-${new Date().getFullYear()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
        const order = await tx.order.create({
          data: {
            orderNumber, userId, addressId: address.id,
            shippingAddressSnapshot: { fullName: address.fullName, phone: address.phone, line1: address.line1, line2: address.line2, city: address.city, state: address.state, postalCode: address.postalCode, country: address.country },
            status: input.paymentMethod === "COD" ? OrderStatus.CONFIRMED : OrderStatus.PENDING,
            paymentStatus: PaymentStatus.PENDING, paymentMethod: input.paymentMethod,
            subtotal, discount, shippingFee, tax, total, couponCode, checkoutIdempotencyKey: input.idempotencyKey,
            items: { create: cart.items.map((item) => ({
              productId: item.productId, variantId: item.variantId, productName: item.product.title,
              sku: item.variant?.sku ?? item.product.sku, imageUrl: item.product.images[0]?.url,
              unitPrice: item.variant?.price ?? item.product.price, quantity: item.quantity,
              lineTotal: (item.variant?.price ?? item.product.price).mul(item.quantity),
            })) },
          }, include: { items: true },
        });
        for (const item of cart.items) {
          if (item.variantId) await tx.productVariant.update({ where: { id: item.variantId }, data: { stock: { decrement: item.quantity } } });
          else await tx.product.update({ where: { id: item.productId }, data: { stock: { decrement: item.quantity } } });
          await tx.inventoryMovement.create({ data: { productId: item.productId, variantId: item.variantId ?? undefined, type: "STOCK_OUT", quantity: -item.quantity, note: `Order ${order.orderNumber}` } });
        }
        if (couponId) {
          await tx.coupon.update({ where: { id: couponId }, data: { usedCount: { increment: 1 } } });
          await tx.couponRedemption.create({ data: { couponId, userId, orderId: order.id } });
        }
        await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
        await tx.payment.create({ data: { orderId: order.id, provider: input.paymentMethod, amount: total, status: PaymentStatus.PENDING, idempotencyKey: `order:${order.id}` } });
        await tx.notification.create({ data: { userId, type: "ORDER_UPDATE", title: "Order placed", body: `Your order ${order.orderNumber} has been created.`, href: `/orders/${order.id}` } });
        return order;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (input.idempotencyKey && error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        const existing = await prisma.order.findUnique({ where: { checkoutIdempotencyKey: input.idempotencyKey }, include: { items: true } });
        if (existing) {
          if (existing.userId !== userId) throw forbidden("This checkout key belongs to another account");
          return existing;
        }
      }
      throw error;
    }
  },
  async list(userId: string) {
    return prisma.order.findMany({ where: { userId }, include: { items: { take: 3 }, payments: { select: { status: true, provider: true } } }, orderBy: { createdAt: "desc" } });
  },
  async get(userId: string, id: string, isAdmin = false) {
    const order = await prisma.order.findUnique({ where: { id }, include: { items: true, payments: true, returnRequest: true } });
    if (!order) throw notFound("Order not found");
    if (!isAdmin && order.userId !== userId) throw forbidden("You cannot view this order");
    return order;
  },
  async cancel(userId: string, id: string) {
    return prisma.$transaction(async (tx) => {
      const order = await tx.order.findFirst({ where: { id, userId }, include: { items: true, couponRedemption: true } });
      if (!order) throw notFound("Order not found");
      if (order.status !== OrderStatus.PENDING && order.status !== OrderStatus.CONFIRMED) throw badRequest("This order can no longer be cancelled");
      const claimed = await tx.order.updateMany({
        where: { id: order.id, userId, status: { in: [OrderStatus.PENDING, OrderStatus.CONFIRMED] } },
        data: { status: OrderStatus.CANCELLED, cancelledAt: new Date(), ...(order.paymentStatus === PaymentStatus.PAID ? { paymentStatus: PaymentStatus.REFUND_PENDING } : {}) },
      });
      if (claimed.count !== 1) throw badRequest("This order has already changed and cannot be cancelled now");
      for (const item of order.items) {
        if (item.variantId) await tx.productVariant.update({ where: { id: item.variantId }, data: { stock: { increment: item.quantity } } });
        else await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
        await tx.inventoryMovement.create({ data: { productId: item.productId, variantId: item.variantId ?? undefined, type: "RETURN", quantity: item.quantity, note: `Cancelled order ${order.orderNumber}` } });
      }
      if (order.paymentStatus === PaymentStatus.PAID) await tx.payment.updateMany({ where: { orderId: order.id, status: PaymentStatus.PAID }, data: { refundStatus: "PENDING" } });
      if (order.couponRedemption) {
        await tx.couponRedemption.delete({ where: { id: order.couponRedemption.id } });
        await tx.coupon.updateMany({ where: { id: order.couponRedemption.couponId, usedCount: { gt: 0 } }, data: { usedCount: { decrement: 1 } } });
      }
      await tx.notification.create({ data: { userId, type: "ORDER_UPDATE", title: "Order cancelled", body: `Order ${order.orderNumber} was cancelled. ${order.paymentStatus === PaymentStatus.PAID ? "A refund review has been opened." : "Reserved stock has been released."}`, href: `/orders/${order.id}` } });
      return tx.order.findUniqueOrThrow({ where: { id: order.id }, include: { items: true, payments: true } });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }
};
