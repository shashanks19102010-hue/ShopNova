"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Heart, ShoppingBag, Star, Eye, X, ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { toggleWishlist } from "@/lib/wishlist";
import { formatPrice, type Product } from "@/lib/catalog";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const add = useCartStore((s) => s.add);
  const saved = useWishlistStore((s) => s.has(product.id));
  const [quickView, setQuickView] = useState(false);
  const canBuy = product.stock > 0;

  const addToBag = () => {
    if (!canBuy) return;
    add(product);
    toast.success("Added to bag", { description: product.title });
  };

  return (
    <>
      <article className="product-card group overflow-hidden rounded-2xl border border-[#E4EAF3] bg-white p-2.5 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-3">
        <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[#EFF4FB]">
          <Link href={"/product/" + product.slug} aria-label={"View " + product.title}>
            <Image src={product.image} alt={product.title} fill sizes="(max-width: 640px) 50vw, 25vw" priority={priority} className="object-cover transition duration-700 group-hover:scale-[1.035]" />
          </Link>
          {product.discountPct > 0 && (
            <span className="absolute left-3 top-3 rounded-full bg-[#F97316] px-2.5 py-1 text-[9px] font-extrabold tracking-[.06em] text-white shadow-sm">
              SAVE {product.discountPct}%
            </span>
          )}
          <button type="button" onClick={() => void toggleWishlist(product)} className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center bg-[#F7F9FD]/95 text-[#334866] transition hover:text-[#8a4f48]" aria-label={saved ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={saved}>
            <Heart size={16} className={saved ? "fill-current text-[#8a4f48]" : ""} strokeWidth={1.5} />
          </button>
          <button type="button" onClick={() => setQuickView(true)} className="absolute bottom-3 left-3 inline-flex h-9 items-center gap-2 rounded-lg bg-white/95 px-3 text-[10px] font-bold uppercase tracking-[.08em] text-[#1557C0] opacity-100 shadow-sm transition sm:opacity-0 sm:group-hover:opacity-100" aria-label={"Quick view " + product.title}>
            <Eye size={13} strokeWidth={1.5} /> Quick view
          </button>
        </div>
        <div className="pt-3">
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="truncate text-[9px] font-semibold uppercase tracking-[.16em] text-[#8391A7]">{product.brand}</span>
            <span className="inline-flex shrink-0 items-center gap-1 text-[10px] text-[#607089]">
              <Star size={11} className="fill-[#F97316] text-[#F97316]" strokeWidth={1} /> {product.ratingAverage.toFixed(1)} <span className="text-[#9AA8BD]">({product.reviewCount})</span>
            </span>
          </div>
          <Link href={"/product/" + product.slug} className="font-editorial block min-h-[2.8rem] text-[15px] font-normal leading-6 text-[#14243D] transition hover:text-[#1557C0] sm:text-base">
            {product.title}
          </Link>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <b className="text-sm font-semibold text-[#14243D]">{formatPrice(product.price)}</b>
            {product.compareAtPrice > product.price && <span className="text-[11px] text-[#9b9b92] line-through">{formatPrice(product.compareAtPrice)}</span>}
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-[#E4EAF3] pt-2.5">
            <button type="button" onClick={addToBag} disabled={!canBuy} aria-label={"Add " + product.title + " to cart"} className="text-[10px] font-bold uppercase tracking-[.13em] text-[#1557C0] transition hover:text-[#14243D] disabled:cursor-not-allowed disabled:text-[#9AA8BD]">
              {canBuy ? "Add to bag +" : "Out of stock"}
            </button>
            <Link href={"/product/" + product.slug} aria-label={"View details for " + product.title} className="flex h-7 w-7 items-center justify-center text-[#8391A7] transition hover:text-[#14243D]">
              <ArrowUpRight size={15} strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </article>

      {quickView && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#181c16]/55 p-4 backdrop-blur-[2px]" onClick={() => setQuickView(false)}>
          <section role="dialog" aria-modal="true" aria-label={"Quick view: " + product.title} className="relative grid w-full max-w-3xl gap-6 bg-[#F7F9FD] p-4 shadow-2xl sm:grid-cols-2 sm:p-7" onClick={(event) => event.stopPropagation()}>
            <button type="button" onClick={() => setQuickView(false)} aria-label="Close quick view" className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center bg-[#EFF4FB] text-[#334866] hover:bg-[#E5EEFC]"><X size={16} /></button>
            <div className="relative aspect-[4/5] overflow-hidden bg-[#EFF4FB]">
              <Image src={product.image} alt={product.title} fill sizes="(max-width: 640px) 90vw, 320px" className="object-cover" />
            </div>
            <div className="flex flex-col justify-center px-2 py-4 sm:px-4">
              <p className="eyebrow">{product.brand} / {product.category}</p>
              <h2 className="font-editorial mt-3 text-2xl font-normal leading-tight text-[#14243D] sm:text-3xl">{product.title}</h2>
              <p className="mt-4 text-sm leading-7 text-[#607089]">{product.description}</p>
              <div className="mt-5 flex items-baseline gap-2"><b className="text-lg font-semibold text-[#14243D]">{formatPrice(product.price)}</b>{product.compareAtPrice > product.price && <span className="text-xs text-[#9b9b92] line-through">{formatPrice(product.compareAtPrice)}</span>}</div>
              <button type="button" disabled={!canBuy} onClick={() => { addToBag(); setQuickView(false); }} className="mt-6 inline-flex h-11 items-center justify-center gap-2 bg-[#1557C0] px-5 text-[10px] font-bold uppercase tracking-[.15em] text-white transition hover:bg-[#0B367D] disabled:bg-[#9AA8BD]"><ShoppingBag size={14} strokeWidth={1.5} /> Add to bag</button>
              <Link href={"/product/" + product.slug} onClick={() => setQuickView(false)} className="mt-4 border-b border-[#C7D3E4] pb-1 text-center text-[10px] font-semibold uppercase tracking-[.13em] text-[#1557C0]">View full details</Link>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
