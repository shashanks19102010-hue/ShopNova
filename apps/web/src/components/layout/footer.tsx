import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-20 bg-[#20271e] text-[#f2f0e8]">
      <div className="container-shell grid gap-10 py-14 sm:py-16 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" aria-label="Shop Nova home" className="inline-flex">
            <Image src="/brand/shop-nova-logo.svg" alt="Shop Nova" width={190} height={42} className="h-auto w-[170px] brightness-0 invert" />
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-7 text-[#b7b8ac]">A considered marketplace for useful things, thoughtful details and the everyday objects we keep close.</p>
          <a href="mailto:hello@shopnova.store" className="mt-5 inline-flex items-center gap-2 border-b border-[#777d6c] pb-1 text-[10px] font-semibold uppercase tracking-[.15em] text-[#ebe8dc] hover:text-white">Get in touch <ArrowUpRight size={13} /></a>
        </div>
        <div>
          <p className="mb-5 text-[9px] font-bold uppercase tracking-[.2em] text-[#9ca18f]">Discover</p>
          <div className="space-y-3 text-xs text-[#d4d3c8]">
            <Link className="block transition hover:text-white" href="/products">All objects</Link>
            <Link className="block transition hover:text-white" href="/products?sort=popular">Popular pieces</Link>
            <Link className="block transition hover:text-white" href="/products?sort=newest">New arrivals</Link>
          </div>
        </div>
        <div>
          <p className="mb-5 text-[9px] font-bold uppercase tracking-[.2em] text-[#9ca18f]">Your account</p>
          <div className="space-y-3 text-xs text-[#d4d3c8]">
            <Link className="block transition hover:text-white" href="/account">Profile & addresses</Link>
            <Link className="block transition hover:text-white" href="/orders">Orders & tracking</Link>
            <Link className="block transition hover:text-white" href="/wishlist">Saved items</Link>
          </div>
        </div>
        <div>
          <p className="mb-5 text-[9px] font-bold uppercase tracking-[.2em] text-[#9ca18f]">A little help</p>
          <p className="text-xs leading-6 text-[#b7b8ac]">Questions about an order or a product? We would be glad to help.</p>
          <a href="mailto:hello@shopnova.store" className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#eeeade] hover:text-white">hello@shopnova.store <ArrowUpRight size={13} /></a>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-shell flex flex-col gap-2 py-5 text-[9px] uppercase tracking-[.13em] text-[#9ca18f] sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Shop Nova. All rights reserved.</span>
          <span>Considered design · Everyday utility · Thoughtful service</span>
        </div>
      </div>
    </footer>
  );
}
