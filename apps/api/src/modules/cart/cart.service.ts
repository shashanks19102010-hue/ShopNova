import { prisma } from "../../lib/prisma";
import { badRequest, notFound } from "../../utils/errors";

const includeCart = { items: { orderBy: { createdAt: "asc" as const }, include: { product: { include: { images: { orderBy: { sortOrder: "asc" as const }, take: 1 }, brand: true } }, variant: true } } };

export const cartService = {
  async get(userId: string) {
    const cart = await prisma.cart.upsert({ where: { userId }, create: { userId }, update: {}, include: includeCart });
    const subtotal = cart.items.reduce((sum, item) => sum + Number(item.variant?.price ?? item.product.price) * item.quantity, 0);
    return { ...cart, subtotal, itemCount: cart.items.reduce((sum, item) => sum + item.quantity, 0) };
  },
  async add(userId: string, input: { productId: string; variantId?: string; quantity: number }) {
    const product = await prisma.product.findFirst({ where: { id: input.productId, isActive: true } });
    if (!product) throw notFound("Product is no longer available");
    let stock = product.stock;
    if (input.variantId) {
      const variant = await prisma.productVariant.findFirst({ where: { id: input.variantId, productId: product.id, isActive: true } });
      if (!variant) throw notFound("Product option not found");
      stock = variant.stock;
    }
    const cart = await prisma.cart.upsert({ where: { userId }, create: { userId }, update: {} });
    const existing = await prisma.cartItem.findFirst({ where: { cartId: cart.id, productId: input.productId, variantId: input.variantId ?? null } });
    const nextQty = (existing?.quantity ?? 0) + input.quantity;
    if (stock < nextQty) throw badRequest("Requested quantity is not available in stock");
    if (existing) await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: nextQty } });
    else await prisma.cartItem.create({ data: { cartId: cart.id, productId: input.productId, variantId: input.variantId, quantity: input.quantity } });
    return this.get(userId);
  },
  async update(userId: string, itemId: string, quantity: number) {
    const item = await prisma.cartItem.findFirst({ where: { id: itemId, cart: { userId } }, include: { product: true, variant: true } });
    if (!item) throw notFound("Cart item not found");
    const stock = item.variant?.stock ?? item.product.stock;
    if (quantity > stock) throw badRequest("Requested quantity is not available in stock");
    await prisma.cartItem.update({ where: { id: itemId }, data: { quantity } });
    return this.get(userId);
  },
  async remove(userId: string, itemId: string) {
    const result = await prisma.cartItem.deleteMany({ where: { id: itemId, cart: { userId } } });
    if (result.count === 0) throw notFound("Cart item not found");
    return this.get(userId);
  },
  async clear(userId: string) {
    await prisma.cartItem.deleteMany({ where: { cart: { userId } } });
    return this.get(userId);
  },
};
