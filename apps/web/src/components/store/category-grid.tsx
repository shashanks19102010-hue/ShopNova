import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { categories } from "@/lib/catalog";

export function CategoryGrid() {
  return (
    <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {categories.map((item, index) => (
        <Link key={item.slug} href={"/products?category=" + item.slug} className="group block">
          <div className="relative aspect-[.82] overflow-hidden bg-[#eeede7]">
            <Image src={item.image} alt={item.name} fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover transition duration-700 group-hover:scale-[1.035]" />
            <span className="absolute left-3 top-3 text-[9px] font-semibold tracking-[.16em] text-white/90 drop-shadow sm:left-4 sm:top-4">0{index + 1}</span>
            <span className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#f7f6f2]/95 text-[#4b5b3d] opacity-0 transition duration-300 group-hover:opacity-100 sm:bottom-4 sm:right-4"><ArrowUpRight size={16} /></span>
          </div>
          <div className="flex items-baseline justify-between gap-2 pt-3">
            <div>
              <h3 className="font-editorial text-base font-normal text-[#20241d] sm:text-lg">{item.name}</h3>
              <p className="mt-1 text-[10px] text-[#85867d] sm:text-xs">{item.caption}</p>
            </div>
            <span className="text-[9px] font-medium tracking-widest text-[#a2a195]">SHOP</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
