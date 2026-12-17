import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/store/product-detail";
import { getProduct, type Product } from "@/lib/catalog";

async function loadProduct(slug: string): Promise<Product | undefined> {
  const api = process.env.API_URL || "http://localhost:4000/api/v1";
  try {
    const response = await fetch(`${api}/products/${slug}`, { cache: "no-store" });
    if (response.ok) {
      const payload = await response.json(); const raw = payload.data;
      return { id: raw.id, title: raw.title, slug: raw.slug, sku: raw.sku, description: raw.description, price: Number(raw.price), compareAtPrice: Number(raw.compareAtPrice || raw.price), discountPct: raw.discountPct, ratingAverage: Number(raw.ratingAverage), reviewCount: raw.reviewCount, stock: raw.stock, category: raw.category?.name || "Collection", brand: raw.brand?.name || "SuperNova", image: raw.images?.[0]?.url || "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=900", gallery: raw.images?.map((image: {url:string}) => image.url) || [] };
    }
  } catch { /* local catalogue keeps the storefront previewable before the API is started */ }
  return getProduct(slug);
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params; const product = await loadProduct(slug);
  return { title: product?.title || "Product not found", description: product?.description.slice(0, 155) };
}
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const product = await loadProduct(slug);
  if (!product) notFound();
  return <ProductDetail product={product}/>;
}
