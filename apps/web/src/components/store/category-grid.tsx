import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { categories } from "@/lib/catalog";

const accents = [
  { tag: "01 / TECH & GADGETS", tone: "bg-[#DDEBFF]" },
  { tag: "02 / STYLE & EVERYDAY", tone: "bg-[#F8E7DD]" },
  { tag: "03 / HOME & LIVING", tone: "bg-[#E8EBDD]" },
  { tag: "04 / BEAUTY & CARE", tone: "bg-[#F3E5EF]" }
];

export function CategoryGrid() {
  return (
    <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {categories.map((item, index) => (
        <Link key={item.slug} href={"/products?category=" + item.slug} className="group relative isolate min-h-[210px] overflow-hidden bg-[#EAF0F8] sm:min-h-[285px]">
          <Image src={item.image} alt={item.name} fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover transition duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E3B]/85 via-[#0B1E3B]/10 to-transparent" />
          <span className="absolute left-3 top-3 rounded-sm bg-white/95 px-2 py-1 text-[8px] font-black tracking-[.1em] text-[#14243D] sm:left-4 sm:top-4 sm:text-[9px]">{accents[index]?.tag}</span>
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3.5 text-white sm:p-5">
            <div className="min-w-0"><h3 className="text-sm font-black tracking-[-.02em] sm:text-lg">{item.name}</h3><p className="mt-1 text-[10px] text-white/80 sm:text-xs">{item.caption}</p></div>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F97316] text-white transition group-hover:rotate-45 sm:h-9 sm:w-9"><ArrowUpRight size={17} /></span>
          </div>
        </Link>
      ))}
    </div>
  );
}
