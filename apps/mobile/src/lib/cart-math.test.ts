import { cartCount, cartSubtotal, deliveryFee } from "./cart-math";
import type { Product } from "./catalog";
const product: Product = { id: "p1", title: "Test", slug: "test", description: "", price: 250, compareAtPrice: 300, ratingAverage: 4, reviewCount: 2, stock: 5, image: "https://example.com/item.png", category: "Home", brand: "SN" };
describe("cart calculations", () => {
  it("calculates subtotal and total quantity", () => {
    const items = [{ product, quantity: 2 }, { product: { ...product, id: "p2", price: 100 }, quantity: 1 }];
    expect(cartSubtotal(items)).toBe(600); expect(cartCount(items)).toBe(3);
  });
  it("waives delivery at the free-shipping threshold", () => { expect(deliveryFee(998)).toBe(49); expect(deliveryFee(999)).toBe(0); expect(deliveryFee(0)).toBe(0); });
});
