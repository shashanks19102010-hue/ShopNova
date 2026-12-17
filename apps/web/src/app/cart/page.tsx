import type { Metadata } from "next";
import { CartView } from "@/components/store/cart-view";
export const metadata: Metadata = { title: "Your shopping bag" };
export default function CartPage() { return <CartView/>; }
