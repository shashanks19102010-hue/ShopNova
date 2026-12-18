"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, ArrowUpRight, ShieldCheck, Truck } from "lucide-react";
import { useCartStore } from "@/store/cart-store";
import { formatPrice } from "@/lib/catalog";
import { Button } from "@/components/ui/button";

export function CartView() {
  const items = useCartStore((state) => state.items);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const remove = useCartStore((state) => state.remove);
  const subtotal = useCartStore((state) => state.subtotal());
  const remainingForDelivery = Math.max(0, 999 - subtotal);
  const delivery = subtotal >= 999 ? 0 : 49;
  const total = subtotal + delivery;

  if (!items.length) {
    return (
      <div className="container-shell py-20 sm:py-28">
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center border border-[#deddd5] text-[#657650]"><ShoppingBag size={22} strokeWidth={1.3} /></div>
          <p className="eyebrow mt-7">Your selection</p>
          <h1 className="font-editorial mt-3 text-3xl font-normal tracking-tight text-[#20241d] sm:text-4xl">Your bag is waiting.</h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-[#77796f]">There is nothing in your bag just yet. Take a look around and find something that belongs in your everyday.</p>
          <Link href="/products" className="mt-8 inline-flex h-11 items-center gap-4 bg-[#4b5b3d] px-5 text-[10px] font-bold uppercase tracking-[.15em] text-white transition hover:bg-[#38452f]">Explore the collection <ArrowUpRight size={15} /></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-shell py-8 sm:py-12">
      <div className="mb-8 border-b border-[#deddd5] pb-6">
        <p className="eyebrow">Your selection / {items.length} {items.length === 1 ? "item" : "items"}</p>
        <h1 className="font-editorial mt-3 text-3xl font-normal tracking-tight text-[#20241d] sm:text-4xl">Your shopping bag.</h1>
      </div>
      <div className="grid gap-10 lg:grid-cols-[1fr_340px] lg:gap-16">
        <div>
          <div className="hidden grid-cols-[1fr_100px_110px] border-b border-[#deddd5] pb-3 text-[9px] font-bold uppercase tracking-[.16em] text-[#8b8c82] sm:grid">
            <span>Product</span><span className="text-center">Quantity</span><span className="text-right">Total</span>
          </div>
          <div className="divide-y divide-[#e7e5dd]">
            {items.map(({ product, quantity }) => (
              <div key={product.id} className="grid grid-cols-[84px_1fr] gap-4 py-5 sm:grid-cols-[104px_1fr_100px_110px] sm:items-center sm:gap-5">
                <Link href={"/product/" + product.slug} className="relative aspect-[4/5] w-[84px] overflow-hidden bg-[#eeede7] sm:w-[104px]">
                  <Image src={product.image} alt={product.title} fill sizes="104px" className="object-cover" />
                </Link>
                <div className="min-w-0">
                  <p className="text-[9px] font-semibold uppercase tracking-[.15em] text-[#8b8c82]">{product.brand}</p>
                  <Link href={"/product/" + product.slug} className="font-editorial mt-1 block text-base font-normal leading-6 text-[#20241d] hover:text-[#4b5b3d]">{product.title}</Link>
                  <p className="mt-2 text-xs font-semibold text-[#4d5146]">{formatPrice(product.price)}</p>
                  <button type="button" onClick={() => remove(product.id)} className="mt-3 inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[.12em] text-[#92938a] transition hover:text-[#8a4f48]"><Trash2 size={12} /> Remove</button>
                </div>
                <div className="col-start-2 row-start-2 flex h-9 w-fit items-center border border-[#deddd5] sm:col-start-3 sm:row-start-1 sm:justify-self-center">
                  <button type="button" onClick={() => setQuantity(product.id, quantity - 1)} aria-label={"Decrease quantity of " + product.title} className="px-2.5 text-[#686b61] hover:text-[#20241d]"><Minus size={12} /></button>
                  <span className="w-7 text-center text-xs tabular-nums text-[#34382f]">{quantity}</span>
                  <button type="button" onClick={() => setQuantity(product.id, quantity + 1)} aria-label={"Increase quantity of " + product.title} className="px-2.5 text-[#686b61] hover:text-[#20241d]"><Plus size={12} /></button>
                </div>
                <b className="col-start-2 row-start-2 self-center justify-self-end text-xs font-semibold text-[#20241d] sm:col-start-4 sm:row-start-1">{formatPrice(product.price * quantity)}</b>
              </div>
            ))}
          </div>
          <div className="mt-6 border-t border-[#deddd5] pt-5">
            <Link href="/products" className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.13em] text-[#4b5b3d] hover:text-[#20241d]"><ArrowUpRight size={14} /> Continue browsing</Link>
          </div>
        </div>

        <aside className="h-fit bg-[#eeede7] p-5 sm:p-6 lg:sticky lg:top-36">
          <p className="eyebrow">A quick summary</p>
          <h2 className="font-editorial mt-2 text-2xl font-normal text-[#20241d]">Order summary</h2>
          {remainingForDelivery > 0 ? (
            <div className="mt-5">
              <p className="text-xs leading-5 text-[#686b61]">You are {formatPrice(remainingForDelivery)} away from complimentary delivery.</p>
              <div className="mt-3 h-[3px] bg-[#d8d7cd]"><div className="h-full bg-[#657650]" style={{ width: Math.min(100, (subtotal / 999) * 100) + "%" }} /></div>
            </div>
          ) : (
            <p className="mt-5 text-xs text-[#657650]">Complimentary delivery unlocked.</p>
          )}
          <div className="mt-6 space-y-3 border-t border-[#d8d7cd] pt-5 text-xs">
            <div className="flex justify-between text-[#686b61]"><span>Subtotal</span><span className="font-semibold text-[#34382f]">{formatPrice(subtotal)}</span></div>
            <div className="flex justify-between text-[#686b61]"><span>Delivery</span><span className="font-semibold text-[#34382f]">{delivery === 0 ? "Complimentary" : formatPrice(delivery)}</span></div>
          </div>
          <div className="mt-5 flex justify-between border-t border-[#d8d7cd] pt-5 text-sm"><span className="font-semibold text-[#34382f]">Total</span><b className="text-base font-semibold text-[#20241d]">{formatPrice(total)}</b></div>
          <Link href="/checkout" className="mt-6 block"><Button className="h-12 w-full rounded-none text-[10px] font-bold uppercase tracking-[.15em]">Continue to checkout <ArrowUpRight size={15} /></Button></Link>
          <div className="mt-5 space-y-2 border-t border-[#d8d7cd] pt-4 text-[10px] text-[#77796f]">
            <p className="flex items-center gap-2"><ShieldCheck size={13} className="text-[#657650]" /> Secure checkout</p>
            <p className="flex items-center gap-2"><Truck size={13} className="text-[#657650]" /> Delivery updates after dispatch</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
