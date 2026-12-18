import Link from "next/link";
import { ArrowRight, PackageCheck, ShieldCheck, Headphones, RotateCcw, ArrowUpRight } from "lucide-react";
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

      <section className="container-shell border-b border-[#e2e0d7] py-5 sm:py-6">
        <div className="grid grid-cols-2 gap-y-5 sm:grid-cols-4 sm:gap-5">
          {[
            { icon: PackageCheck, title: "Thoughtfully selected", desc: "A considered product edit" },
            { icon: ShieldCheck, title: "Secure checkout", desc: "Protected payment flow" },
            { icon: RotateCcw, title: "Easy returns", desc: "On eligible items" },
            { icon: Headphones, title: "Here to help", desc: "Support when you need it" }
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3 px-1">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#deddd5] text-[#657650]"><item.icon size={16} strokeWidth={1.4} /></span>
              <span><span className="block text-[10px] font-semibold text-[#3f433a]">{item.title}</span><span className="mt-1 block text-[9px] text-[#898a80]">{item.desc}</span></span>
            </div>
          ))}
        </div>
      </section>

      <RecentlyViewed />

      <section className="container-shell py-12 sm:py-16">
        <SectionHeading eyebrow="Explore by category" title="A place for everything." description="From the everyday essentials to the pieces that make a space feel like yours." href="/products" />
        <CategoryGrid />
      </section>

      <section className="bg-[#eeede7] py-12 sm:py-16">
        <div className="container-shell">
          <SectionHeading eyebrow="Selected for you" title="The everyday edit." description="Useful, well-considered pieces for the little rituals and bigger days." href="/products" />
          <ProductGrid items={featured} priorityFirst />
        </div>
      </section>

      <section className="container-shell py-12 sm:py-16">
        <div className="grid gap-0 md:grid-cols-[.9fr_1.1fr]">
          <div className="flex min-h-[300px] flex-col items-start justify-center bg-[#dfe2d6] px-7 py-10 sm:px-10 md:px-12">
            <p className="eyebrow">Made for your everyday</p>
            <h2 className="font-editorial mt-4 max-w-sm text-3xl font-normal leading-tight tracking-[-.035em] text-[#20241d] sm:text-4xl">The things around us should feel just right.</h2>
            <p className="mt-4 max-w-sm text-xs leading-6 text-[#676b5f] sm:text-sm">Discover useful technology, considered personal style and objects that bring a little more calm to your home.</p>
            <Link href="/products" className="mt-7 inline-flex items-center gap-3 border-b border-[#4b5b3d] pb-2 text-[10px] font-bold uppercase tracking-[.14em] text-[#38452f]">Explore all objects <ArrowUpRight size={15} /></Link>
          </div>
          <div className="relative min-h-[300px] overflow-hidden bg-[#d2d0c4]">
            <div className="absolute inset-0 bg-cover bg-center transition duration-700 hover:scale-[1.02]" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1400&q=85')" }} role="img" aria-label="Calm contemporary home interior" />
          </div>
        </div>
      </section>

      <section className="container-shell pb-14 sm:pb-16">
        <SectionHeading eyebrow="Loved by our customers" title="The pieces people return to." description="A few favourites worth taking another look at." href="/products?sort=popular" />
        <ProductGrid items={bestsellers} />
      </section>

      <section className="border-y border-[#e2e0d7] bg-[#f0efe9] py-9 sm:py-11">
        <div className="container-shell flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div><p className="eyebrow">A better way to shop</p><h2 className="font-editorial mt-2 text-2xl font-normal text-[#20241d] sm:text-3xl">Thoughtful finds, without the noise.</h2></div>
          <Link href="/products" className="inline-flex items-center gap-3 border-b border-[#4b5b3d] pb-2 text-[10px] font-bold uppercase tracking-[.14em] text-[#4b5b3d]">Browse the collection <ArrowRight size={15} /></Link>
        </div>
      </section>
    </>
  );
}
