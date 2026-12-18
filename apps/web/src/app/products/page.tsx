import type { Metadata } from "next";
import { ProductListing } from "@/components/store/product-listing";
import { products, type Product } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Shop all products",
  description: "Browse the Shop Nova collection of everyday essentials."
};

async function loadProducts(): Promise<Product[]> {
  const api = process.env.API_URL || "http://localhost:4000/api/v1";
  try {
    const response = await fetch(api + "/products?page=1&limit=100", { cache: "no-store" });
    if (!response.ok) return products;
    const payload = await response.json();
    const rows = payload?.data?.items || payload?.data || payload?.items || [];
    if (!Array.isArray(rows) || !rows.length) return products;
    const live = rows.map((raw: Record<string, unknown>) => {
      const price = Number(raw.price || 0);
      const compareAtPrice = Number(raw.compareAtPrice || raw.mrp || price);
      const images = raw.images as Array<{ url?: string }> | undefined;
      const category = raw.category as { name?: string } | undefined;
      const brand = raw.brand as { name?: string; slug?: string } | undefined;
      return {
        id: String(raw.id),
        title: String(raw.title),
        slug: String(raw.slug),
        sku: String(raw.sku || ""),
        description: String(raw.description || ""),
        price,
        compareAtPrice,
        discountPct: Number(raw.discountPct || (compareAtPrice > price && compareAtPrice > 0 ? Math.round((1 - price / compareAtPrice) * 100) : 0)),
        featured: Boolean(raw.isFeatured || raw.featured),
        ratingAverage: Number(raw.ratingAverage || 0),
        reviewCount: Number(raw.reviewCount || 0),
        stock: Number(raw.stock || 0),
        category: category?.name || "Collection",
        brand: brand?.name || "Shop Nova",
        brandSlug: brand?.slug || "",
        image: images?.[0]?.url || products[0].image,
        gallery: images?.map((image) => image.url || products[0].image) || []
      } satisfies Product;
    });
    return live.length ? live : products;
  } catch {
    return products;
  }
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; sort?: string }> }) {
  const params = await searchParams;
  const catalogue = await loadProducts();
  return <ProductListing products={catalogue} initialQuery={params.q || ""} initialCategory={params.category || ""} initialSort={params.sort || "relevance"} />;
}
