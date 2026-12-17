import type { Product } from "./catalog";
export type CartLine = { product: Product; quantity: number };
export const cartSubtotal = (items: CartLine[]) => items.reduce((total, item) => total + item.product.price * item.quantity, 0);
export const cartCount = (items: CartLine[]) => items.reduce((total, item) => total + item.quantity, 0);
export const deliveryFee = (subtotal: number) => subtotal === 0 || subtotal >= 999 ? 0 : 49;
