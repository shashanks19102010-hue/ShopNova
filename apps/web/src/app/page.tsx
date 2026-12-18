import Link from "next/link";
import { ArrowRight, PackageCheck, ShieldCheck, Headphones, RotateCcw, ArrowUpRight, Zap } from "lucide-react";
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

  return (
    <>
      <Hero banners={banners} />

      <section className="container-shell -mt-1 py-6 sm:py-8">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { icon: PackageCheck, title: "Quality picks", desc: "Useful products, chosen well" },
            { icon: ShieldCheck, title: "Secure checkout", desc: "A safer way to pay" },
            { icon: RotateCcw, title: "Easy returns", desc: "On eligible purchases" },
            { icon: Headphones, title: "Here to help", desc: "Support when you need it" }
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3 rounded-xl border border-[#E4EAF3] bg-white p-3 shadow-card sm:p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#1557C0]"><item.icon size={18} strokeWidth={1.8} /></span>
              <span><span className="block text-xs font-bold text-[#14243D]">{item.title}</span><span className="mt-1 block text-[10px] leading-4 text-[#607089]">{item.desc}</span></span>
            </div>
          ))}
        </div>
      </section>

      <RecentlyViewed />

      <section className="container-shell py-9 sm:py-12">
        <SectionHeading eyebrow="Find your next favourite" title="Shop by category" description="A quick route to the things you need, use and love." href="/products" />
        <CategoryGrid />
      </section>

      <section className="bg-white py-10 sm:py-14">
        <div className="container-shell">
          <div className="mb-7 flex items-end justify-between gap-4 border-b border-[#E4EAF3] pb-5">
            <div><p className="eyebrow">The weekly edit</p><h2 className="mt-2 text-2xl font-extrabold tracking-[-.04em] text-[#14243D] sm:text-3xl">Smart picks. Everyday prices.</h2><p className="mt-2 text-sm text-[#607089]">Standout essentials, ready to make your day better.</p></div>
            <Link href="/products" className="hidden items-center gap-2 text-xs font-bold text-[#1557C0] hover:text-[#0B367D] sm:inline-flex">Shop all <ArrowUpRight size={15} /></Link>
          </div>
          <ProductGrid items={featured} priorityFirst />
        </div>
      </section>

      <section className="container-shell py-10 sm:py-14">
        <div className="grid overflow-hidden rounded-2xl bg-[#EAF2FF] md:grid-cols-[.9fr_1.1fr]">
          <div className="flex min-h-[300px] flex-col items-start justify-center px-6 py-10 sm:px-10 md:px-12">
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[.12em] text-[#1557C0]"><Zap size={13} className="text-[#F97316]" /> Made for your everyday</p>
            <h2 className="mt-5 max-w-sm text-3xl font-extrabold leading-tight tracking-[-.05em] text-[#14243D] sm:text-4xl">The little upgrades add up.</h2>
            <p className="mt-4 max-w-sm text-sm leading-7 text-[#526783]">Discover useful technology, personal style and home essentials that make everyday routines feel easier.</p>
            <Link href="/products" className="mt-7 inline-flex h-11 items-center gap-3 rounded-lg bg-[#1557C0] px-5 text-xs font-extrabold text-white transition hover:bg-[#0B367D]">Explore all products <ArrowRight size={15} /></Link>
          </div>
          <div className="relative min-h-[280px] overflow-hidden bg-[#D4E2F7]">
            <div className="absolute inset-0 bg-cover bg-center transition duration-700 hover:scale-[1.025]" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1400&q=88')" }} role="img" aria-label="Contemporary home interior" />
            <div className="absolute bottom-5 right-5 rounded-xl bg-white/95 px-4 py-3 shadow-lg"><p className="text-[9px] font-bold uppercase tracking-[.14em] text-[#607089]">Small details</p><p className="mt-1 text-sm font-extrabold text-[#14243D]">Make a big difference.</p></div>
          </div>
        </div>
      </section>

      <section className="container-shell pb-12 sm:pb-14">
        <SectionHeading eyebrow="Customer favourites" title="Popular for a reason" description="The products people come back to." href="/products?sort=popular" />
        <ProductGrid items={bestsellers} />
      </section>
    </>
  );
}
