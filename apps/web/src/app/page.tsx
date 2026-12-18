import Link from "next/link";
import { ArrowRight, BadgePercent, PackageCheck, ShieldCheck, Headphones, RotateCcw, Sparkles } from "lucide-react";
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
      fetch(api + "/products?page=1&limit=24&sort=popular", { cache: "no-store" }),
      fetch(api + "/banners?placement=HOME_HERO", { cache: "no-store" })
    ]);
    const [catalogue, banners] = await Promise.all([
      catalogueResponse.ok ? catalogueResponse.json() : null,
      bannerResponse.ok ? bannerResponse.json() : null
    ]);
    const live: Product[] = (catalogue?.data?.items || []).map((raw: Record<string, unknown>) => ({
      id: String(raw.id),
      title: String(raw.title),
      slug: String(raw.slug),
      sku: String(raw.sku),
      description: String(raw.description || ""),
      price: Number(raw.price),
      compareAtPrice: Number(raw.compareAtPrice || raw.price),
      discountPct: Number(raw.discountPct || 0),
      featured: Boolean(raw.isFeatured),
      ratingAverage: Number(raw.ratingAverage || 0),
      reviewCount: Number(raw.reviewCount || 0),
      stock: Number(raw.stock || 0),
      category: String((raw.category as { name?: string } | undefined)?.name || "Collection"),
      brand: String((raw.brand as { name?: string } | undefined)?.name || "Shop Nova"),
      brandSlug: String((raw.brand as { slug?: string } | undefined)?.slug || ""),
      image: String(((raw.images as Array<{ url: string }> | undefined)?.[0]?.url) || products[0].image)
    }));
    return { catalogue: live.length ? live : products, banners: (banners?.data || []) as Banner[] };
  } catch {
    return { catalogue: products, banners: [] as Banner[] };
  }
}

export default async function HomePage() {
  const { catalogue, banners } = await loadStorefront();
  const featured = (catalogue.filter((item) => item.featured).length ? catalogue.filter((item) => item.featured) : catalogue).slice(0, 4);
  const bestsellers = [...catalogue].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 4);
  const valuePicks = [...catalogue].sort((a, b) => b.discountPct - a.discountPct).slice(0, 4);

  return (
    <>
      <Hero banners={banners} />
      <section className="container-shell relative z-10 -mt-5">
        <div className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-100 bg-white p-3 shadow-soft sm:grid-cols-4 sm:gap-3 sm:p-5">
          {[
            { icon: PackageCheck, title: "Free delivery", desc: "On orders over ₹999" },
            { icon: ShieldCheck, title: "Secure checkout", desc: "Protected payment flow" },
            { icon: RotateCcw, title: "Easy returns", desc: "Simple return experience" },
            { icon: Headphones, title: "Here to help", desc: "Friendly customer support" }
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3 rounded-xl p-2 sm:p-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><item.icon size={19} /></span>
              <span className="min-w-0"><span className="block text-xs font-extrabold text-slate-900 sm:text-sm">{item.title}</span><span className="mt-1 block text-[10px] text-slate-400 sm:text-xs">{item.desc}</span></span>
            </div>
          ))}
        </div>
      </section>

      <RecentlyViewed />

      <section className="container-shell py-12 sm:py-16">
        <SectionHeading eyebrow="Find your corner" title="What are you shopping for today?" description="Jump straight into the categories you love, then discover something new along the way." href="/products" />
        <CategoryGrid />
      </section>

      <section className="border-y border-brand-100 bg-gradient-to-br from-[#f1f5ff] via-white to-[#fff3ed] py-12 sm:py-16">
        <div className="container-shell">
          <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div><p className="eyebrow">Good value, right now</p><h2 className="mt-2 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">Worth a closer look.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">Hand-picked products with standout value. Compare, explore and choose what works for you.</p></div>
            <Link href="/products?sort=popular" className="inline-flex items-center gap-2 text-sm font-extrabold text-brand-600 hover:text-brand-700">Explore all picks <ArrowRight size={16} /></Link>
          </div>
          <ProductGrid items={valuePicks} />
        </div>
      </section>

      <section className="container-shell py-12 sm:py-16">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-[#14213d] px-6 py-8 text-white shadow-soft sm:px-10 sm:py-10 lg:flex lg:items-center lg:justify-between lg:gap-8">
          <div aria-hidden="true" className="absolute -right-12 -top-24 h-72 w-72 rounded-full bg-[#ff6b35]/25 blur-3xl" />
          <div className="relative max-w-2xl">
            <p className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[.2em] text-[#ffb28f]"><BadgePercent size={14} /> A better way to browse</p>
            <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">The little upgrades make a big difference.</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">Explore a growing collection of useful finds across tech, style, home and everyday care.</p>
          </div>
          <Link href="/products" className="relative mt-6 inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#ff6b35] px-5 text-sm font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-[#e95421] lg:mt-0">Shop the collection <ArrowRight size={16} /></Link>
        </div>
      </section>

      <section className="container-shell pb-14 sm:pb-16">
        <SectionHeading eyebrow="Customer favourites" title="Popular with shoppers." description="A few of the products people come back to." href="/products?sort=popular" />
        <ProductGrid items={bestsellers} />
      </section>

      <section className="border-y border-slate-100 bg-white py-10">
        <div className="container-shell flex flex-col items-center text-center">
          <Sparkles size={22} className="text-accent-500" />
          <h2 className="mt-3 text-2xl font-black tracking-tight text-slate-950">Good finds. Better everyday.</h2>
          <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500">Shop Nova brings useful, considered finds together in one place — with a simpler way to discover what you love.</p>
          <Link href="/products" className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-brand-600 hover:text-brand-700">Browse everything <ArrowRight size={16} /></Link>
        </div>
      </section>
    </>
  );
}
