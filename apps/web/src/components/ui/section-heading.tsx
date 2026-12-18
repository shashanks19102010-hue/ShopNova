import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function SectionHeading({ eyebrow, title, description, href }: { eyebrow?: string; title: string; description?: string; href?: string }) {
  return (
    <div className="mb-7 flex flex-col justify-between gap-3 border-b border-[#E4EAF3] pb-5 sm:mb-8 sm:flex-row sm:items-end">
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="mt-2 text-2xl font-extrabold leading-tight tracking-[-.04em] text-[#14243D] sm:text-3xl">{title}</h2>
        {description && <p className="mt-2 max-w-xl text-sm leading-6 text-[#607089] sm:text-[15px]">{description}</p>}
      </div>
      {href && <Link href={href} className="inline-flex items-center gap-2 text-xs font-bold text-[#1557C0] transition hover:text-[#0B367D]">View all <ArrowUpRight size={15} /></Link>}
    </div>
  );
}
