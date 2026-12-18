"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, ShieldCheck, Truck, RotateCcw } from "lucide-react";

type Banner = { id: string; title: string; subtitle?: string | null; imageUrl: string; href?: string | null };

const fallback: Banner[] = [{
  id: "everyday-edit",
  title: "Good finds. Better everyday.",
  subtitle: "From smart essentials to little home upgrades, discover pieces that make every day work better.",
  imageUrl: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1800&q=88",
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
      <div className="relative isolate overflow-hidden rounded-[1.6rem] bg-[#0B2453] shadow-[0_24px_70px_rgba(11,36,83,.18)]">
        <div className="absolute -right-24 -top-36 h-[25rem] w-[25rem] rounded-full border border-white/10" />
        <div className="absolute -right-8 -top-20 h-[19rem] w-[19rem] rounded-full border border-white/10" />
        <div className="grid min-h-[510px] items-stretch md:grid-cols-[.92fr_1.08fr] lg:min-h-[570px]">
          <div className="relative z-10 flex flex-col items-start justify-center px-6 py-12 sm:px-10 md:px-12 lg:px-16 lg:py-16">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.13em] text-[#DCE9FF]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F97316]" /> The Shop Nova edit
            </span>
            <AnimatePresence mode="wait">
              <motion.div key={slide.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .32 }}>
                <h1 className="mt-6 max-w-[550px] text-[2.65rem] font-extrabold leading-[1.05] tracking-[-.055em] text-white sm:text-5xl lg:text-[4.1rem]">
                  {slide.title}
                </h1>
                <p className="mt-6 max-w-[440px] text-sm leading-7 text-[#D5E1F3] sm:text-base">
                  {slide.subtitle || "Discover smart choices for work, home and everything in between."}
                </p>
              </motion.div>
            </AnimatePresence>
            <div className="mt-8 flex w-full flex-wrap items-center gap-3 sm:w-auto">
              <Link href={slide.href || "/products"} className="inline-flex h-12 items-center justify-center gap-3 rounded-lg bg-[#F97316] px-6 text-xs font-extrabold text-white shadow-lg shadow-black/15 transition hover:-translate-y-0.5 hover:bg-[#E45A09]">
                Shop the collection <ArrowRight size={16} />
              </Link>
              <Link href="/products?sort=popular" className="inline-flex h-12 items-center justify-center rounded-lg border border-white/25 px-5 text-xs font-bold text-white transition hover:bg-white/10">
                Explore bestsellers
              </Link>
            </div>
            <div className="mt-10 grid w-full max-w-[430px] grid-cols-3 gap-3 border-t border-white/15 pt-5">
              <div className="flex items-center gap-2 text-[10px] font-semibold text-[#D5E1F3]"><Truck size={16} className="shrink-0 text-[#FF9A57]" /> Fast delivery</div>
              <div className="flex items-center gap-2 text-[10px] font-semibold text-[#D5E1F3]"><ShieldCheck size={16} className="shrink-0 text-[#FF9A57]" /> Secure pay</div>
              <div className="flex items-center gap-2 text-[10px] font-semibold text-[#D5E1F3]"><RotateCcw size={16} className="shrink-0 text-[#FF9A57]" /> Easy returns</div>
            </div>
            {slides.length > 1 && (
              <div className="mt-6 flex items-center gap-3 text-xs text-[#D5E1F3]">
                <button type="button" aria-label="Previous banner" onClick={() => setActive((active - 1 + slides.length) % slides.length)} className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 transition hover:bg-white/10"><ChevronLeft size={16} /></button>
                <span className="tabular-nums">{String(active + 1).padStart(2, "0")} <span className="mx-1 text-white/40">/</span> {String(slides.length).padStart(2, "0")}</span>
                <button type="button" aria-label="Next banner" onClick={() => setActive((active + 1) % slides.length)} className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 transition hover:bg-white/10"><ChevronRight size={16} /></button>
              </div>
            )}
          </div>
          <div className="relative min-h-[280px] overflow-hidden bg-[#24436D] md:min-h-full">
            <AnimatePresence mode="wait">
              <motion.div key={slide.id} initial={{ opacity: .3, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: .6 }} className="absolute inset-0">
                <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('" + slide.imageUrl + "')" }} role="img" aria-label={slide.title} />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0B2453]/30 via-transparent to-[#0B2453]/10" />
              </motion.div>
            </AnimatePresence>
            <div className="absolute bottom-5 left-5 rounded-xl border border-white/20 bg-[#0B2453]/75 px-4 py-3 text-white shadow-lg backdrop-blur-md sm:bottom-7 sm:left-7">
              <p className="text-[9px] font-bold uppercase tracking-[.16em] text-[#FFB47F]">Picked for real life</p>
              <p className="mt-1 text-xs font-semibold">Useful. Reliable. A little more you.</p>
            </div>
            <span className="absolute right-6 top-6 flex h-12 w-12 items-center justify-center rounded-full bg-[#F97316] text-sm font-black text-white shadow-lg">SN</span>
          </div>
        </div>
      </div>
    </section>
  );
}
