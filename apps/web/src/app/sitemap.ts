import type { MetadataRoute } from "next";
import { products } from "@/lib/catalog";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  let slugs = products.map((product) => product.slug);
  try { const response = await fetch(`${process.env.API_URL || "http://localhost:4000/api/v1"}/products?page=1&limit=100&sort=newest`, { next: { revalidate: 300 } }); if (response.ok) { const payload = await response.json(); if (payload.data?.items?.length) slugs = payload.data.items.map((product: { slug: string }) => product.slug); } } catch { /* keep the offline/demo sitemap */ }
  const paths = ["", "/products", "/cart", "/login", "/signup"];
  return [...paths.map((path) => ({ url: `${base}${path}`, lastModified: new Date(), changeFrequency: path === "" ? "daily" as const : "weekly" as const, priority: path === "" ? 1 : .7 })), ...slugs.map((slug) => ({ url: `${base}/product/${slug}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: .8 }))];
}
