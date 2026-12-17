import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Product } from "../lib/catalog";
import { cartCount, cartSubtotal, type CartLine } from "../lib/cart-math";
type CartState = { items: CartLine[]; add: (product: Product) => void; setQuantity: (id: string, quantity: number) => void; remove: (id: string) => void; clear: () => void; count: () => number; subtotal: () => number };
export const useCartStore = create<CartState>()(persist((set, get) => ({
  items: [],
  add: (product) => set((state) => { const match = state.items.find((item) => item.product.id === product.id); return { items: match ? state.items.map((item) => item.product.id === product.id ? { ...item, quantity: Math.min(20, item.quantity + 1) } : item) : [...state.items, { product, quantity: 1 }] }; }),
  setQuantity: (id, quantity) => set((state) => ({ items: quantity < 1 ? state.items.filter((item) => item.product.id !== id) : state.items.map((item) => item.product.id === id ? { ...item, quantity: Math.min(20, quantity) } : item) })),
  remove: (id) => set((state) => ({ items: state.items.filter((item) => item.product.id !== id) })),
  clear: () => set({ items: [] }), count: () => cartCount(get().items), subtotal: () => cartSubtotal(get().items),
}), { name: "supernova-mobile-cart", storage: createJSONStorage(() => AsyncStorage), partialize: (state) => ({ items: state.items }) as CartState }));
