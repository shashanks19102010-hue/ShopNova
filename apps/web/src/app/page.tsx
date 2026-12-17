import Link from "next/link";
import { ArrowRight, BadgePercent, PackageCheck, ShieldCheck, Sparkles } from "lucide-react";
import { Hero } from "@/components/store/hero";
import { CategoryGrid } from "@/components/store/category-grid";
import { ProductGrid } from "@/components/store/product-grid";
import { SectionHeading } from "@/components/ui/section-heading";
import { RecentlyViewed } from "@/components/store/recently-viewed";
import { products, type Product } from "@/lib/catalog";

type Banner = { id: string; title: string; subtitle?: string | null; imageUrl: string; href?: string | null };
async function loadStorefront() {
  const api = process.env.API_URL || "http://localhost:4000/api/v1";
  try {
    const [catalogueResponse, bannerResponse] = await Promise.all([
      fetch(`${api}/products?page=1&limit=24&sort=popular`, { cache: "no-store" }),
      fetch(`${api}/banners?placement=HOME_HERO`, { cache: "no-store" }),
    ]);
    const [catalogue, banners] = await Promise.all([catalogueResponse.ok ? catalogueResponse.json() : null, bannerResponse.ok ? bannerResponse.json() : null]);
    const live: Product[] = (catalogue?.data?.items || []).map((raw: Record<string, unknown>) => ({
      id: String(raw.id), title: String(raw.title), slug: String(raw.slug), sku: String(raw.sku), description: String(raw.description || ""),
      price: Number(raw.price), compareAtPrice: Number(raw.compareAtPrice || raw.price), discountPct: Number(raw.discountPct || 0), featured: Boolean(raw.isFeatured), ratingAverage: Number(raw.ratingAverage || 0), reviewCount: Number(raw.reviewCount || 0), stock: Number(raw.stock || 0),
      category: String((raw.category as { name?: string } | undefined)?.name || "Collection"), brand: String((raw.brand as { name?: string } | undefined)?.name || "SuperNova"), brandSlug: String((raw.brand as { slug?: string } | undefined)?.slug || ""), image: String(((raw.images as Array<{ url: string }> | undefined)?.[0]?.url) || products[0].image),
    }));
    return { catalogue: live.length ? live : products, banners: (banners?.data || []) as Banner[] };
  } catch { return { catalogue: products, banners: [] as Banner[] }; }
}

export default async function HomePage() {
  const { catalogue, banners } = await loadStorefront();
  const featured = (catalogue.filter((item) => item.featured).length ? catalogue.filter((item) => item.featured) : catalogue).slice(0, 4);
  const bestsellers = [...catalogue].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 4);
  return <>
    <Hero banners={banners}/>
    <section className="container-shell py-14 sm:py-18"><div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-card sm:grid-cols-4 sm:p-5">{[{icon: PackageCheck, title:"Thoughtful picks", desc:"Quality-first essentials"},{icon: ShieldCheck,title:"Secure checkout",desc:"Protected payments"},{icon: BadgePercent,title:"Good value",desc:"Clear, honest pricing"},{icon: Sparkles,title:"Easy returns",desc:"A smoother experience"}].map((item) => <div key={item.title} className="flex items-start gap-3 p-2"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><item.icon size={18}/></div><div><p className="text-xs font-bold text-slate-900 sm:text-sm">{item.title}</p><p className="mt-1 text-[10px] text-slate-400 sm:text-xs">{item.desc}</p></div></div>)}</div></section>
    <RecentlyViewed/>
    <section className="container-shell pb-14"><SectionHeading eyebrow="Browse by mood" title="A little something for every day." description="Explore the corners of our collection, from useful upgrades to the details that make a space yours." href="/products"/><CategoryGrid/></section>
    <section className="bg-[#f8fbff] py-14 sm:py-16"><div className="container-shell"><SectionHeading eyebrow="Picked for you" title="The good stuff, right now." description="A few customer favourites worth a closer look." href="/products?sort=popular"/><ProductGrid items={featured} priorityFirst/></div></section>
    <section className="container-shell py-14 sm:py-16"><div className="mb-8 grid gap-5 rounded-[1.75rem] bg-slate-950 px-6 py-8 text-white sm:grid-cols-[1fr_auto] sm:items-center sm:px-10"><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-brand-300">A small welcome</p><h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">A better find is just around the corner.</h2><p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">Enjoy 10% off your first order when your cart is over ₹999 with code <strong className="text-white">WELCOME10</strong>.</p></div><Link href="/products" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-bold text-white transition hover:bg-brand-500">Start exploring <ArrowRight size={16}/></Link></div><SectionHeading eyebrow="Worth another look" title="Everyday favourites." href="/products"/><ProductGrid items={bestsellers}/></section>
    <section className="border-y border-slate-100 bg-white py-12"><div className="container-shell flex flex-col items-center text-center"><Sparkles className="text-brand-600" size={22}/><h2 className="mt-3 text-2xl font-black tracking-tight text-slate-950">A little more thoughtful. A lot more you.</h2><p className="mt-2 max-w-lg text-sm leading-6 text-slate-500">SuperNova brings useful, considered finds together in one place — with an easier way to discover what you love.</p><Link href="/products" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand-600 hover:text-brand-700">Explore all products <ArrowRight size={16}/></Link></div></section>
  </>;
}
