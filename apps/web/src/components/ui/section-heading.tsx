import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function SectionHeading({ eyebrow, title, description, href }: { eyebrow?: string; title: string; description?: string; href?: string }) {
  return (
    <div className="mb-7 flex flex-col justify-between gap-3 border-b border-[#e2e0d7] pb-5 sm:mb-8 sm:flex-row sm:items-end">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="font-editorial mt-2 text-2xl font-normal leading-tight tracking-[-.035em] text-[#20241d] sm:text-3xl">{title}</h2>
        {description && <p className="mt-2 max-w-xl text-xs leading-6 text-[#77796f] sm:text-sm">{description}</p>}
      </div>
      {href && <Link href={href} className="quiet-link inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.14em]">View all <ArrowUpRight size={14} /></Link>}
    </div>
  );
}
