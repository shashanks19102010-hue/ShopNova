"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, Truck, ShieldCheck } from "lucide-react";

type Banner = { id: string; title: string; subtitle?: string | null; imageUrl: string; href?: string | null };
const fallback: Banner[] = [{
  id: "default",
  title: "Big discoveries. Better prices.",
  subtitle: "From tech upgrades to everyday essentials, find the things you love in one easy place.",
  imageUrl: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1500",
  href: "/products"
}];

export function Hero({ banners = [] }: { banners?: Banner[] }) {
  const slides = banners.length ? banners : fallback;
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (slides.length < 2) return;
    const timer = window.setInterval(() => setActive((index) => (index + 1) % slides.length), 6500);
    return () => window.clearInterval(timer);
  }, [slides.length]);
  const slide = slides[active] || slides[0]!;

  return (
    <section className="container-shell pt-4 sm:pt-6">
      <div className="hero-surface relative isolate grid min-h-[510px] overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#17379f] via-[#244bd0] to-[#14266f] text-white shadow-soft md:min-h-[470px] md:grid-cols-[1.02fr_.98fr]">
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-28 h-72 w-72 rounded-full border-[36px] border-white/[0.06]" />
        <div aria-hidden="true" className="pointer-events-none absolute bottom-[-120px] left-[38%] h-72 w-72 rounded-full bg-[#ff6b35]/20 blur-3xl" />
        <div className="relative z-10 flex flex-col items-start justify-center px-6 py-9 sm:px-10 md:px-14 md:py-12">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[.18em] text-white">
            <Sparkles size={13} className="text-[#ffd08a]" /> THE SHOP NOVA EDIT
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={slide.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .35 }}>
              <h1 className="max-w-[560px] text-[2.65rem] font-black leading-[1.04] tracking-[-.045em] text-white sm:text-6xl">
                {slide.title}
              </h1>
              <p className="mt-5 max-w-md text-sm leading-7 text-blue-100 sm:text-base">
                {slide.subtitle || "Discover useful upgrades and everyday essentials, all in one place."}
              </p>
            </motion.div>
          </AnimatePresence>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href={slide.href || "/products"} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-extrabold text-[#1d3da9] shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50">
              Explore the collection <ArrowRight size={17} />
            </Link>
            <Link href="/products?sort=popular" className="inline-flex h-12 items-center justify-center rounded-xl border border-white/35 bg-white/10 px-5 text-sm font-bold text-white transition hover:bg-white/20">
              Shop popular picks
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 text-[11px] font-semibold text-blue-100">
            <span className="inline-flex items-center gap-2"><Truck size={15} className="text-[#ffd08a]" /> Free delivery over ₹999</span>
            <span className="inline-flex items-center gap-2"><ShieldCheck size={15} className="text-[#ffd08a]" /> Secure checkout</span>
          </div>
          {slides.length > 1 && (
            <div className="mt-6 flex items-center gap-2">
              <button type="button" aria-label="Previous banner" onClick={() => setActive((active - 1 + slides.length) % slides.length)} className="rounded-full p-1.5 text-white/80 transition hover:bg-white/15 hover:text-white"><ChevronLeft size={18} /></button>
              {slides.map((banner, index) => (
                <button type="button" key={banner.id} aria-label={"Show banner " + (index + 1)} aria-pressed={active === index} onClick={() => setActive(index)} className={"h-1.5 rounded-full transition-all " + (active === index ? "w-7 bg-[#ffd08a]" : "w-1.5 bg-white/45")} />
              ))}
              <button type="button" aria-label="Next banner" onClick={() => setActive((active + 1) % slides.length)} className="rounded-full p-1.5 text-white/80 transition hover:bg-white/15 hover:text-white"><ChevronRight size={18} /></button>
            </div>
          )}
        </div>
        <div className="relative min-h-[230px] overflow-hidden md:min-h-full">
          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('" + slide.imageUrl + "')" }} role="img" aria-label={slide.title} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#14266f]/70 via-transparent to-transparent md:bg-gradient-to-r md:from-[#244bd0]/10 md:via-transparent md:to-transparent" />
          <div className="absolute bottom-5 right-5 rounded-2xl border border-white/60 bg-white/95 px-4 py-3 text-[#14213d] shadow-lift backdrop-blur sm:bottom-8 sm:right-8">
            <p className="text-[9px] font-black uppercase tracking-[.2em] text-[#315de8]">Your next great find</p>
            <p className="mt-1 text-sm font-extrabold">Starts right here.</p>
          </div>
          <div className="absolute right-6 top-6 flex h-20 w-20 animate-float flex-col items-center justify-center rounded-full bg-[#ff6b35] text-center text-white shadow-xl sm:right-10 sm:top-10 sm:h-24 sm:w-24">
            <span className="text-lg font-black leading-none sm:text-2xl">NOVA</span>
            <span className="mt-1 text-[8px] font-extrabold uppercase tracking-widest">Daily finds</span>
          </div>
        </div>
      </div>
    </section>
  );
}
