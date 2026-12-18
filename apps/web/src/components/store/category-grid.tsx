import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { categories } from "@/lib/catalog";

export function CategoryGrid() {
  return (
    <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {categories.map((item, index) => (
        <Link key={item.slug} href={"/products?category=" + item.slug} className="group overflow-hidden rounded-2xl border border-[#E4EAF3] bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift">
          <div className="relative aspect-[1.15] overflow-hidden bg-[#EFF4FB]">
            <Image src={item.image} alt={item.name} fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover transition duration-700 group-hover:scale-[1.055]" />
            <span className="absolute left-3 top-3 flex h-7 min-w-7 items-center justify-center rounded-full bg-white/95 px-2 text-[10px] font-bold text-[#1557C0] shadow-sm">0{index + 1}</span>
            <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#F97316] text-white shadow-md transition duration-300 group-hover:rotate-45"><ArrowUpRight size={17} /></span>
          </div>
          <div className="flex items-center justify-between gap-2 p-3.5 sm:p-4">
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold text-[#14243D] sm:text-base">{item.name}</h3>
              <p className="mt-1 text-[11px] text-[#607089] sm:text-xs">{item.caption}</p>
            </div>
            <span className="shrink-0 text-[10px] font-bold text-[#1557C0]">Shop</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
