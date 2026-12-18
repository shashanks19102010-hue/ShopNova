import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { categories } from "@/lib/catalog";

export function CategoryGrid() {
  return (
    <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {categories.map((item, index) => (
        <Link key={item.slug} href={"/products?category=" + item.slug} className="group relative isolate min-h-[205px] overflow-hidden rounded-2xl bg-slate-100 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:min-h-[245px]">
          <Image src={item.image} alt={item.name} fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover transition duration-700 group-hover:scale-110" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101b35]/90 via-[#101b35]/15 to-transparent" />
          <span className="absolute left-3 top-3 rounded-full border border-white/30 bg-white/20 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-widest text-white backdrop-blur-md">0{index + 1} / SHOP</span>
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-white sm:p-5">
            <div>
              <h3 className="text-base font-black leading-tight sm:text-xl">{item.name}</h3>
              <p className="mt-1 text-[10px] font-medium text-white/75 sm:text-xs">{item.caption}</p>
            </div>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#244bd0] transition group-hover:bg-[#ff6b35] group-hover:text-white"><ArrowUpRight size={16} /></span>
          </div>
        </Link>
      ))}
    </div>
  );
}
