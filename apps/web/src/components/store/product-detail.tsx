"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Heart, Minus, Plus, ShieldCheck, Truck, RotateCcw, Star, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatPrice, type Product } from "@/lib/catalog";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { toggleWishlist } from "@/lib/wishlist";
import { ProductReviews } from "@/components/store/product-reviews";
import { RelatedProducts } from "@/components/store/related-products";

export function ProductDetail({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const [image, setImage] = useState(product.image);
  const add = useCartStore((state) => state.add);
  const saved = useWishlistStore((state) => state.has(product.id));
  const gallery = product.gallery?.length ? product.gallery : [product.image];
  const canBuy = product.stock > 0;

  function addToBag() {
    if (!canBuy) return;
    add(product, quantity);
    toast.success("Added to bag", { description: product.title });
  }

  return (
    <div className="container-shell py-7 sm:py-10">
      <div className="mb-6 flex items-center gap-2 text-[10px] uppercase tracking-[.12em] text-[#8b8c82]">
        <Link href="/" className="hover:text-[#4b5b3d]">Home</Link><span>/</span><Link href="/products" className="hover:text-[#4b5b3d]">Shop</Link><span>/</span><span className="max-w-[180px] truncate text-[#55584f]">{product.title}</span>
      </div>
      <div className="grid gap-8 lg:grid-cols-[1.08fr_.92fr] lg:gap-16">
        <div className="grid gap-3 sm:grid-cols-[76px_1fr]">
          {gallery.length > 1 && <div className="order-2 flex gap-2 overflow-x-auto sm:order-1 sm:flex-col">{gallery.map((src, index) => <button key={src + index} type="button" onClick={() => setImage(src)} aria-label={"View image " + (index + 1)} className={"relative h-[68px] w-[58px] shrink-0 overflow-hidden border " + (image === src ? "border-[#4b5b3d]" : "border-transparent")}><Image src={src} alt={product.title + " view " + (index + 1)} fill sizes="60px" className="object-cover" /></button>)}</div>}
          <div className="relative order-1 aspect-[4/4.7] overflow-hidden bg-[#eeede7] sm:order-2">
            <Image src={image} alt={product.title} fill priority sizes="(max-width: 1024px) 100vw, 58vw" className="object-cover" />
          </div>
        </div>
        <div className="flex flex-col justify-center lg:py-8">
          <p className="eyebrow">{product.brand} / {product.category}</p>
          <h1 className="font-editorial mt-4 text-3xl font-normal leading-[1.12] tracking-[-.035em] text-[#20241d] sm:text-4xl lg:text-[2.8rem]">{product.title}</h1>
          <div className="mt-4 flex items-center gap-2 text-xs text-[#77796f]"><span className="inline-flex items-center gap-1 text-[#a48143]"><Star size={12} className="fill-current" /> {product.ratingAverage.toFixed(1)}</span><span>·</span><span>{product.reviewCount} reviews</span></div>
          <div className="mt-6 flex items-baseline gap-3 border-b border-[#e7e5dd] pb-6">
            <b className="text-xl font-semibold text-[#20241d]">{formatPrice(product.price)}</b>
            {product.compareAtPrice > product.price && <><span className="text-sm text-[#9b9b92] line-through">{formatPrice(product.compareAtPrice)}</span><span className="text-[10px] font-semibold uppercase tracking-wider text-[#657650]">Save {product.discountPct}%</span></>}
          </div>
          <p className="mt-6 text-sm leading-7 text-[#6d7066]">{product.description}</p>
          <p className={"mt-5 text-[10px] font-semibold uppercase tracking-[.12em] " + (canBuy ? "text-[#657650]" : "text-[#9b625c]")}>{canBuy ? "Available · " + product.stock + " in stock" : "Currently unavailable"}</p>
          <div className="mt-6 flex items-center gap-3">
            <span className="text-[10px] font-bold uppercase tracking-[.14em] text-[#77796f]">Quantity</span>
            <div className="flex h-10 items-center border border-[#deddd5]">
              <button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease quantity" className="px-3 text-[#66695f] hover:text-[#20241d]"><Minus size={13} /></button>
              <span className="w-8 text-center text-xs tabular-nums">{quantity}</span>
              <button type="button" onClick={() => setQuantity(Math.min(20, quantity + 1))} aria-label="Increase quantity" className="px-3 text-[#66695f] hover:text-[#20241d]"><Plus size={13} /></button>
            </div>
            <button type="button" onClick={() => void toggleWishlist(product)} aria-label={saved ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={saved} className="flex h-10 w-10 items-center justify-center border border-[#deddd5] text-[#62655b] hover:text-[#8a4f48]"><Heart size={17} className={saved ? "fill-current text-[#8a4f48]" : ""} /></button>
          </div>
          <div className="mt-5 grid grid-cols-[1fr_auto] gap-2">
            <Button size="lg" className="h-12 rounded-none text-[10px] font-bold uppercase tracking-[.16em]" disabled={!canBuy} onClick={addToBag}>Add to bag</Button>
            <Link href="/cart" className="flex h-12 items-center border border-[#4b5b3d] px-4 text-[10px] font-bold uppercase tracking-[.12em] text-[#4b5b3d] transition hover:bg-[#e9ece3]">View bag</Link>
          </div>
          <div className="mt-7 border-y border-[#e7e5dd] py-4">
            <div className="flex items-center gap-3 py-2 text-xs text-[#6d7066]"><Truck size={15} className="text-[#657650]" /><span>Complimentary delivery on orders over ₹999</span></div>
            <div className="flex items-center gap-3 py-2 text-xs text-[#6d7066]"><RotateCcw size={15} className="text-[#657650]" /><span>Easy returns on eligible items</span></div>
            <div className="flex items-center gap-3 py-2 text-xs text-[#6d7066]"><ShieldCheck size={15} className="text-[#657650]" /><span>Secure checkout</span></div>
          </div>
        </div>
      </div>
      <div className="mt-14 border-t border-[#deddd5] pt-2"><ProductReviews productId={product.id} slug={product.slug} /><RelatedProducts product={product} /></div>
    </div>
  );
}
