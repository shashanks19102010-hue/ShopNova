"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

type Banner = { id: string; title: string; subtitle?: string | null; imageUrl: string; href?: string | null };
const fallback: Banner[] = [{ id: "default", title: "Good finds. Better everyday.", subtitle: "From little upgrades to everyday essentials, discover a collection picked to make life feel a little more considered.", imageUrl: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1400", href: "/products" }];

export function Hero({ banners = [] }: { banners?: Banner[] }) {
  const slides = banners.length ? banners : fallback;
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (slides.length < 2) return;
    const timer = window.setInterval(() => setActive((index) => (index + 1) % slides.length), 6500);
    return () => window.clearInterval(timer);
  }, [slides.length]);
  const slide = slides[active] || slides[0]!;
  return <section className="container-shell pt-5 sm:pt-8">
    <div className="hero-surface relative isolate grid min-h-[390px] overflow-hidden rounded-[2rem] bg-[#eaf3ff] md:min-h-[480px] md:grid-cols-[1.02fr_.98fr]">
      <div className="relative z-10 flex flex-col items-start justify-center px-6 py-10 sm:px-10 md:px-14">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white/70 px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest text-brand-700"><Sparkles size={13}/> The everyday edit</div>
        <AnimatePresence mode="wait"><motion.div key={slide.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .35 }}>
          <h1 className="max-w-[560px] text-[2.65rem] font-black leading-[1.04] tracking-tight text-slate-950 sm:text-6xl">{slide.title}</h1>
          <p className="mt-5 max-w-md text-sm leading-7 text-slate-600 sm:text-base">{slide.subtitle || "Discover useful upgrades and everyday essentials."}</p>
        </motion.div></AnimatePresence>
        <div className="mt-7 flex flex-wrap gap-3"><Link href={slide.href || "/products"}><Button size="lg">Explore the collection <ArrowRight size={17}/></Button></Link><Link href="/products?sort=popular"><Button size="lg" variant="outline">See bestsellers</Button></Link></div>
        <div className="mt-8 flex items-center gap-2 text-[11px] text-slate-500"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500"/> Curated essentials · Easy, secure checkout</div>
        {slides.length > 1 && <div className="mt-5 flex items-center gap-2">
          <button aria-label="Previous banner" onClick={() => setActive((active - 1 + slides.length) % slides.length)}><ChevronLeft/></button>
          {slides.map((banner, index) => <button key={banner.id} aria-label={`Show banner ${index + 1}`} aria-pressed={active === index} onClick={() => setActive(index)} className={`h-1.5 rounded-full ${active === index ? "w-6 bg-brand-600" : "w-1.5 bg-slate-300"}`}></button>)}
          <button aria-label="Next banner" onClick={() => setActive((active + 1) % slides.length)}><ChevronRight/></button>
        </div>}
      </div>
      <div className="relative min-h-[240px] overflow-hidden md:min-h-full" style={{ backgroundImage: `url("${slide.imageUrl}")`, backgroundSize: "cover", backgroundPosition: "center" }} role="img" aria-label={slide.title}>
        <div className="absolute inset-0 bg-gradient-to-r from-[#eaf3ff] via-transparent to-transparent"/>
      </div>
    </div>
  </section>;
}