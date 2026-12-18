"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, Truck, ShieldCheck, RotateCcw } from "lucide-react";

type Banner = { id: string; title: string; subtitle?: string | null; imageUrl: string; href?: string | null };

const fallback: Banner[] = [{
  id: "everyday-edit",
  title: "Good finds. Better everyday.",
  subtitle: "Big on the things you love. Easy on the everyday. Find your next favourite across tech, style and home.",
  imageUrl: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1800&q=90",
  href: "/products"
}];

const campaigns = [
  { label: "Tech that gets you", note: "Small upgrades. Big difference.", href: "/products?category=electronics" },
  { label: "A little more you", note: "Find your everyday style.", href: "/products?category=fashion" },
  { label: "Make room for better", note: "Thoughtful home essentials.", href: "/products?category=home-living" }
];

export function Hero({ banners = [] }: { banners?: Banner[] }) {
  const slides = banners.length ? banners : fallback;
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (slides.length < 2) return;
    const timer = window.setInterval(() => setActive((index) => (index + 1) % slides.length), 7000);
    return () => window.clearInterval(timer);
  }, [slides.length]);
  const slide = slides[active] || slides[0]!;

  return (
    <section className="container-shell pt-4 sm:pt-6">
      <div className="relative isolate overflow-hidden rounded-[1.35rem] bg-[#EAF1FC]">
        <div className="pointer-events-none absolute -left-20 -top-28 h-72 w-72 rounded-full border-[38px] border-white/35" />
        <div className="grid min-h-[480px] md:min-h-[540px] md:grid-cols-[.88fr_1.12fr]">
          <div className="relative z-10 flex flex-col items-start justify-center px-6 py-10 sm:px-10 md:px-11 lg:px-16 lg:py-14">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[.15em] text-[#1557C0] shadow-sm">
              <Sparkles size={13} className="text-[#F97316]" /> THE EVERYDAY EDIT · 2026
            </span>
            <AnimatePresence mode="wait">
              <motion.div key={slide.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .35 }}>
                <h1 className="mt-7 max-w-[540px] text-[2.8rem] font-black leading-[.99] tracking-[-.065em] text-[#102A56] sm:text-6xl lg:text-[4.45rem]">
                  {slide.title}
                </h1>
                <p className="mt-6 max-w-[410px] text-sm leading-7 text-[#405777] sm:text-base">
                  {slide.subtitle || "Discover the everyday essentials and little upgrades worth bringing home."}
                </p>
              </motion.div>
            </AnimatePresence>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href={slide.href || "/products"} className="inline-flex h-12 items-center gap-3 rounded-lg bg-[#F97316] px-6 text-xs font-extrabold text-white shadow-[0_8px_20px_rgba(249,115,22,.24)] transition hover:-translate-y-0.5 hover:bg-[#E45A09]">
                Shop the collection <ArrowRight size={16} />
              </Link>
              <Link href="/products?sort=popular" className="inline-flex h-12 items-center gap-2 px-2 text-xs font-bold text-[#1557C0] transition hover:gap-3">
                Explore bestsellers <ArrowRight size={14} />
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-5 gap-y-3 border-t border-[#C9D8EE] pt-5 text-[10px] font-bold text-[#405777]">
              <span className="inline-flex items-center gap-2"><Truck size={15} className="text-[#1557C0]" /> Delivery made easy</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck size={15} className="text-[#1557C0]" /> Secure checkout</span>
              <span className="inline-flex items-center gap-2"><RotateCcw size={15} className="text-[#1557C0]" /> Easy returns</span>
            </div>
            {slides.length > 1 && <div className="mt-5 flex items-center gap-3 text-xs font-bold text-[#405777]">
              <button type="button" aria-label="Previous banner" onClick={() => setActive((active - 1 + slides.length) % slides.length)} className="flex h-8 w-8 items-center justify-center rounded-full border border-[#B8CAE3] transition hover:bg-white"><ChevronLeft size={16} /></button>
              <span className="tabular-nums">{String(active + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span>
              <button type="button" aria-label="Next banner" onClick={() => setActive((active + 1) % slides.length)} className="flex h-8 w-8 items-center justify-center rounded-full border border-[#B8CAE3] transition hover:bg-white"><ChevronRight size={16} /></button>
            </div>}
          </div>
          <div className="relative min-h-[290px] overflow-hidden bg-[#C6D7EF] md:min-h-full">
            <AnimatePresence mode="wait">
              <motion.div key={slide.id} initial={{ opacity: .4, scale: 1.045 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: .65 }} className="absolute inset-0">
                <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('" + slide.imageUrl + "')" }} role="img" aria-label={slide.title} />
                <div className="absolute inset-0 bg-gradient-to-r from-[#102A56]/10 via-transparent to-[#102A56]/15" />
              </motion.div>
            </AnimatePresence>
            <div className="absolute left-5 top-5 rounded-xl bg-white px-4 py-3 shadow-[0_12px_32px_rgba(16,42,86,.16)] sm:left-8 sm:top-8">
              <p className="text-[9px] font-extrabold uppercase tracking-[.15em] text-[#F97316]">Good things inside</p>
              <p className="mt-1 text-sm font-black text-[#102A56]">Find your next favourite.</p>
            </div>
            <div className="absolute bottom-5 right-5 max-w-[190px] rounded-xl bg-[#F97316] p-4 text-white shadow-[0_14px_32px_rgba(16,42,86,.22)] sm:bottom-8 sm:right-8 sm:max-w-[220px] sm:p-5">
              <p className="text-[9px] font-extrabold uppercase tracking-[.15em] text-white/80">The good stuff</p>
              <p className="mt-1 text-xl font-black leading-tight tracking-[-.04em] sm:text-2xl">Starts right here.</p>
              <Link href="/products" className="mt-3 inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-wider">Shop now <ArrowRight size={13} /></Link>
            </div>
            <span className="absolute bottom-7 left-7 hidden rounded-full border border-white/70 bg-white/75 px-4 py-2 text-[9px] font-extrabold uppercase tracking-[.16em] text-[#102A56] backdrop-blur sm:block">Shop Nova · Made for real life</span>
          </div>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 sm:mt-4 sm:gap-3">
        {campaigns.map((item, index) => (
          <Link key={item.label} href={item.href} className="group flex min-h-[76px] items-center justify-between gap-2 border-b-2 border-[#DCE5F2] bg-white px-3 py-3 transition hover:border-[#F97316] sm:min-h-[88px] sm:px-5">
            <span className="min-w-0"><span className="block text-[10px] font-black leading-4 text-[#14243D] sm:text-sm">{item.label}</span><span className="mt-1 hidden text-[10px] text-[#607089] sm:block">{item.note}</span></span>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EFF4FC] text-[#1557C0] transition group-hover:bg-[#F97316] group-hover:text-white"><ArrowRight size={13} /></span>
          </Link>
        ))}
      </div>
    </section>
  );
}
