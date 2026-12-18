import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, ShieldCheck, Truck, Headphones } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-20 bg-[#0B2453] text-white">
      <div className="h-1 w-full bg-gradient-to-r from-[#1557C0] via-[#3976D2] to-[#F97316]" />
      <div className="container-shell grid gap-10 py-12 sm:py-16 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" aria-label="Shop Nova home" className="inline-flex rounded-xl bg-white px-3 py-2">
            <Image src="/brand/shop-nova-logo.svg" alt="Shop Nova" width={190} height={42} className="h-auto w-[165px] object-contain" />
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-7 text-[#D5E1F3]">A better way to discover everyday essentials, thoughtful upgrades and things worth keeping.</p>
          <a href="mailto:hello@shopnova.store" className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-[#FFB47F] transition hover:text-white">Get in touch <ArrowUpRight size={14} /></a>
        </div>
        <div>
          <p className="mb-5 text-[10px] font-extrabold uppercase tracking-[.16em] text-[#9EBBE7]">Explore</p>
          <div className="space-y-3 text-sm text-[#D5E1F3]">
            <Link className="block transition hover:text-white" href="/products">All products</Link>
            <Link className="block transition hover:text-white" href="/products?sort=popular">Bestsellers</Link>
            <Link className="block transition hover:text-white" href="/products?sort=newest">New arrivals</Link>
          </div>
        </div>
        <div>
          <p className="mb-5 text-[10px] font-extrabold uppercase tracking-[.16em] text-[#9EBBE7]">Your account</p>
          <div className="space-y-3 text-sm text-[#D5E1F3]">
            <Link className="block transition hover:text-white" href="/account">Profile & addresses</Link>
            <Link className="block transition hover:text-white" href="/orders">Orders & tracking</Link>
            <Link className="block transition hover:text-white" href="/wishlist">Wishlist</Link>
          </div>
        </div>
        <div>
          <p className="mb-5 text-[10px] font-extrabold uppercase tracking-[.16em] text-[#9EBBE7]">Shop with confidence</p>
          <div className="space-y-4 text-xs text-[#D5E1F3]">
            <p className="flex items-center gap-2"><Truck size={15} className="text-[#FF9A57]" /> Delivery updates</p>
            <p className="flex items-center gap-2"><ShieldCheck size={15} className="text-[#FF9A57]" /> Secure checkout</p>
            <p className="flex items-center gap-2"><Headphones size={15} className="text-[#FF9A57]" /> Customer support</p>
          </div>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="container-shell flex flex-col gap-2 py-5 text-[10px] text-[#AFC1E1] sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Shop Nova. All rights reserved.</span>
          <span>Good finds · Everyday value · Better choices</span>
        </div>
      </div>
    </footer>
  );
}
