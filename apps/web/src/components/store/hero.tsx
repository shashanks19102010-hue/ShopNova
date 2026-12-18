"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";

type Banner = { id: string; title: string; subtitle?: string | null; imageUrl: string; href?: string | null };

const fallback: Banner[] = [{
  id: "everyday-edit",
  title: "Everyday things, a little more considered.",
  subtitle: "A thoughtful mix of useful technology, personal style and objects for the spaces we call home.",
  imageUrl: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1800&q=85",
  href: "/products"
}];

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
    <section className="container-shell pt-5 sm:pt-7">
      <div className="hero-surface grid overflow-hidden bg-[#eeede6] md:min-h-[530px] md:grid-cols-[.88fr_1.12fr]">
        <div className="flex flex-col items-start justify-center px-6 py-12 sm:px-10 md:px-14 md:py-16">
          <p className="eyebrow">The Shop Nova collection</p>
          <AnimatePresence mode="wait">
            <motion.div key={slide.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -7 }} transition={{ duration: .38 }}>
              <h1 className="font-editorial mt-5 max-w-[540px] text-[2.75rem] font-normal leading-[1.08] tracking-[-.045em] text-[#20241d] sm:text-6xl lg:text-[4.4rem]">
                {slide.title}
              </h1>
              <p className="mt-6 max-w-[390px] text-sm leading-7 text-[#64665d] sm:text-[15px]">
                {slide.subtitle || "A thoughtful selection for the everyday."}
              </p>
            </motion.div>
          </AnimatePresence>
          <Link href={slide.href || "/products"} className="mt-8 inline-flex h-12 items-center gap-8 border-b border-[#4b5b3d] text-xs font-bold uppercase tracking-[.15em] text-[#38452f] transition hover:gap-10">
            Discover the collection <ArrowUpRight size={16} />
          </Link>
          {slides.length > 1 && (
            <div className="mt-10 flex items-center gap-3 text-xs text-[#77796f]">
              <button type="button" aria-label="Previous banner" onClick={() => setActive((active - 1 + slides.length) % slides.length)} className="p-1 hover:text-[#20241d]"><ChevronLeft size={17} /></button>
              <span className="tabular-nums">{String(active + 1).padStart(2, "0")} <span className="mx-1 text-[#b5b3a9]">/</span> {String(slides.length).padStart(2, "0")}</span>
              <button type="button" aria-label="Next banner" onClick={() => setActive((active + 1) % slides.length)} className="p-1 hover:text-[#20241d]"><ChevronRight size={17} /></button>
            </div>
          )}
        </div>
        <div className="relative min-h-[290px] overflow-hidden bg-[#d8d6cb] md:min-h-[530px]">
          <AnimatePresence mode="wait">
            <motion.div key={slide.id} initial={{ opacity: .35, scale: 1.025 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: .7 }} className="absolute inset-0">
              <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('" + slide.imageUrl + "')" }} role="img" aria-label={slide.title} />
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/45 to-transparent px-5 pb-5 pt-16 text-[9px] font-semibold uppercase tracking-[.2em] text-white sm:px-8 sm:pb-7">
            <span>Objects for everyday living</span><span>Shop Nova · EST. 2026</span>
          </div>
        </div>
      </div>
    </section>
  );
}
