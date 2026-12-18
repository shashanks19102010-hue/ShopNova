"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Heart, ShoppingBag, Star, Eye, X, Plus } from "lucide-react";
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
      <article className="product-card group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:border-brand-100 hover:shadow-lift">
        <div className="relative aspect-square overflow-hidden product-image-surface">
          <Link href={"/product/" + product.slug} aria-label={"View " + product.title}>
            <Image src={product.image} alt={product.title} fill sizes="(max-width: 640px) 50vw, 25vw" priority={priority} className="object-cover transition duration-700 group-hover:scale-105" />
          </Link>
          <div className="absolute left-2.5 top-2.5 flex flex-col items-start gap-1.5 sm:left-3 sm:top-3">
            {product.discountPct > 0 ? <span className="rounded-full bg-[#ff6b35] px-2.5 py-1 text-[9px] font-black uppercase tracking-wide text-white shadow-sm">{product.discountPct}% off</span> : <span className="rounded-full bg-[#244bd0] px-2.5 py-1 text-[9px] font-black uppercase tracking-wide text-white">Popular pick</span>}
            {product.featured && <span className="rounded-full border border-white/80 bg-white/90 px-2.5 py-1 text-[9px] font-extrabold text-[#244bd0]">Bestseller</span>}
          </div>
          <button type="button" onClick={() => void toggleWishlist(product)} className="absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full border border-white/80 bg-white/95 text-slate-500 shadow-sm transition hover:scale-105 hover:text-rose-500 sm:right-3 sm:top-3" aria-label={saved ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={saved}>
            <Heart size={17} className={saved ? "fill-current text-rose-500" : ""} />
          </button>
          <button type="button" onClick={() => setQuickView(true)} className="absolute bottom-3 left-3 hidden h-9 items-center gap-2 rounded-xl border border-white/70 bg-white/95 px-3 text-xs font-bold text-slate-800 opacity-0 shadow-sm transition hover:bg-white group-hover:opacity-100 sm:inline-flex" aria-label={"Quick view " + product.title}>
            <Eye size={14} /> Quick view
          </button>
        </div>
        <div className="p-3 sm:p-4">
          <div className="mb-1.5 flex min-w-0 items-center justify-between gap-2">
            <span className="truncate text-[9px] font-extrabold uppercase tracking-[.15em] text-slate-400 sm:text-[10px]">{product.brand}</span>
            <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-bold text-slate-600 sm:text-[11px]"><Star size={12} className="fill-amber-400 text-amber-400" />{product.ratingAverage.toFixed(1)} <span className="font-medium text-slate-400">({product.reviewCount})</span></span>
          </div>
          <Link href={"/product/" + product.slug} className="line-clamp-2 min-h-[2.5rem] text-xs font-extrabold leading-5 text-slate-900 transition hover:text-brand-600 sm:text-sm">{product.title}</Link>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <b className="text-sm font-black text-slate-950 sm:text-base">{formatPrice(product.price)}</b>
            {product.compareAtPrice > product.price && <span className="text-[10px] text-slate-400 line-through sm:text-xs">{formatPrice(product.compareAtPrice)}</span>}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button type="button" onClick={addToBag} disabled={!canBuy} aria-label={"Add " + product.title + " to cart"} className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-2 text-[11px] font-extrabold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300 sm:h-10 sm:text-xs">
              <Plus size={14} /> {canBuy ? "Add to bag" : "Out of stock"}
            </button>
            <Link href={"/product/" + product.slug} aria-label={"View details for " + product.title} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 sm:h-10 sm:w-10">
              <ShoppingBag size={16} />
            </Link>
          </div>
        </div>
      </article>
      {quickView && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm" onClick={() => setQuickView(false)}>
          <section role="dialog" aria-modal="true" aria-label={"Quick view: " + product.title} className="relative grid w-full max-w-2xl gap-5 overflow-hidden rounded-3xl bg-white p-5 shadow-2xl sm:grid-cols-2 sm:p-7" onClick={(event) => event.stopPropagation()}>
            <button type="button" onClick={() => setQuickView(false)} aria-label="Close quick view" className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"><X size={17} /></button>
            <div className="relative aspect-square overflow-hidden rounded-2xl product-image-surface">
              <Image src={product.image} alt={product.title} fill sizes="(max-width: 640px) 90vw, 300px" className="object-cover" />
            </div>
            <div className="flex flex-col justify-center pr-1">
              <p className="eyebrow">{product.brand} · {product.category}</p>
              <h2 className="mt-2 text-xl font-black text-slate-950 sm:text-2xl">{product.title}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-500">{product.description}</p>
              <div className="mt-4 flex items-baseline gap-2"><b className="text-2xl font-black text-slate-950">{formatPrice(product.price)}</b>{product.compareAtPrice > product.price && <span className="text-sm text-slate-400 line-through">{formatPrice(product.compareAtPrice)}</span>}</div>
              <button type="button" disabled={!canBuy} onClick={() => { addToBag(); setQuickView(false); }} className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-extrabold text-white hover:bg-brand-700 disabled:bg-slate-300"><ShoppingBag size={16} /> Add to bag</button>
              <Link href={"/product/" + product.slug} onClick={() => setQuickView(false)} className="mt-3 text-center text-xs font-bold text-brand-600 hover:text-brand-700">View full product details</Link>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
