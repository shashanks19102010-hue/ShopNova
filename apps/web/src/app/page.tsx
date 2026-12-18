import Link from "next/link";
import { ArrowRight, PackageCheck, ShieldCheck, Headphones, RotateCcw, Zap, Sparkles } from "lucide-react";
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
      id: String(raw.id), title: String(raw.title), slug: String(raw.slug), sku: String(raw.sku),
      description: String(raw.description || ""), price: Number(raw.price), compareAtPrice: Number(raw.compareAtPrice || raw.price),
      discountPct: Number(raw.discountPct || 0), featured: Boolean(raw.isFeatured), ratingAverage: Number(raw.ratingAverage || 0),
      reviewCount: Number(raw.reviewCount || 0), stock: Number(raw.stock || 0),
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
  const deals = [...catalogue].filter((item) => item.discountPct >= 25).sort((a, b) => b.discountPct - a.discountPct).slice(0, 4);

  return (
    <>
      <Hero banners={banners} />

      <section className="container-shell py-7 sm:py-9">
        <div className="grid grid-cols-2 gap-x-4 gap-y-5 border-y border-[#DCE5F2] py-5 sm:grid-cols-4 sm:py-6">
          {[
            { icon: PackageCheck, title: "Thoughtful picks", desc: "Useful things, chosen well" },
            { icon: ShieldCheck, title: "Secure checkout", desc: "Shop with confidence" },
            { icon: RotateCcw, title: "Easy returns", desc: "On eligible purchases" },
            { icon: Headphones, title: "Here to help", desc: "Support when you need it" }
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-[#1557C0]"><item.icon size={18} strokeWidth={1.8} /></span>
              <span><span className="block text-xs font-extrabold text-[#14243D]">{item.title}</span><span className="mt-1 block text-[10px] text-[#607089]">{item.desc}</span></span>
            </div>
          ))}
        </div>
      </section>

      <RecentlyViewed />

      <section className="container-shell pb-10 pt-2 sm:pb-14">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div><p className="eyebrow">A world of good finds</p><h2 className="mt-2 text-2xl font-black tracking-[-.05em] text-[#14243D] sm:text-3xl">What are you into?</h2><p className="mt-2 text-sm text-[#607089]">Start with a category. Find something that feels right.</p></div>
          <Link href="/products" className="mb-1 hidden items-center gap-2 text-xs font-extrabold text-[#1557C0] sm:inline-flex">All categories <ArrowRight size={14} /></Link>
        </div>
        <CategoryGrid />
      </section>

      <section className="bg-white py-10 sm:py-14">
        <div className="container-shell">
          <div className="mb-7 flex items-end justify-between gap-4 border-b border-[#E4EAF3] pb-5">
            <div><p className="eyebrow">Worth a closer look</p><h2 className="mt-2 text-2xl font-black tracking-[-.05em] text-[#14243D] sm:text-3xl">The good stuff, right now.</h2><p className="mt-2 text-sm text-[#607089]">Customer-loved picks for your everyday.</p></div>
            <Link href="/products" className="hidden items-center gap-2 text-xs font-bold text-[#1557C0] hover:text-[#0B367D] sm:inline-flex">Shop everything <ArrowRight size={14} /></Link>
          </div>
          <ProductGrid items={featured} priorityFirst />
        </div>
      </section>

      <section className="container-shell py-10 sm:py-14">
        <div className="relative isolate overflow-hidden bg-[#102A56]">
          <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full border-[42px] border-white/5" />
          <div className="relative grid items-center gap-6 px-6 py-8 sm:px-10 md:grid-cols-[1fr_auto] md:px-14 md:py-11">
            <div><p className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[.16em] text-[#FFB47F]"><Zap size={13} /> The smart-shopper edit</p><h2 className="mt-3 max-w-2xl text-3xl font-black leading-[1.05] tracking-[-.05em] text-white sm:text-4xl">Good deals. Great everyday upgrades.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-[#D3DFF1]">A little something for your desk, your downtime and everything in between.</p></div>
            <Link href="/products?sort=discount" className="inline-flex h-12 items-center justify-center gap-3 self-center bg-[#F97316] px-6 text-xs font-extrabold text-white transition hover:bg-[#E45A09]">Explore the deals <ArrowRight size={15} /></Link>
          </div>
        </div>
      </section>

      <section className="bg-[#FFF7F1] py-10 sm:py-14">
        <div className="container-shell">
          <div className="mb-7 flex items-end justify-between gap-4 border-b border-[#F0DCCB] pb-5">
            <div><p className="eyebrow">Little wins, lower prices</p><h2 className="mt-2 text-2xl font-black tracking-[-.05em] text-[#14243D] sm:text-3xl">Deals worth catching.</h2><p className="mt-2 text-sm text-[#755F51]">Good finds feel even better at a good price.</p></div>
            <Link href="/products?sort=discount" className="hidden items-center gap-2 text-xs font-bold text-[#C84F0C] sm:inline-flex">See all deals <ArrowRight size={14} /></Link>
          </div>
          <ProductGrid items={deals.length ? deals : bestsellers} />
        </div>
      </section>

      <section className="container-shell py-10 sm:py-14">
        <div className="grid overflow-hidden bg-[#E9EEF7] md:grid-cols-[1.05fr_.95fr]">
          <div className="flex min-h-[290px] flex-col items-start justify-center px-6 py-9 sm:px-10 md:px-14">
            <p className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[.15em] text-[#1557C0]"><Sparkles size={13} className="text-[#F97316]" /> A little inspiration</p>
            <h2 className="mt-4 max-w-md text-3xl font-black leading-[1.05] tracking-[-.055em] text-[#102A56] sm:text-4xl">Make everyday feel a little more yours.</h2>
            <p className="mt-4 max-w-sm text-sm leading-7 text-[#526783]">From the way you work to the way you unwind, discover pieces that fit your life.</p>
            <Link href="/products" className="mt-6 inline-flex h-11 items-center gap-3 bg-[#1557C0] px-5 text-xs font-extrabold text-white transition hover:bg-[#0B367D]">Find your next favourite <ArrowRight size={14} /></Link>
          </div>
          <div className="relative min-h-[260px] overflow-hidden bg-[#D4E2F7]">
            <div className="absolute inset-0 bg-cover bg-center transition duration-700 hover:scale-[1.025]" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1400&q=90')" }} role="img" aria-label="Warm contemporary home interior" />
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
