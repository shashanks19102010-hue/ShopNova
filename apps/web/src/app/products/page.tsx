import type { Metadata } from "next";
import { ProductListing } from "@/components/store/product-listing";
export const metadata: Metadata = { title: "Shop all products", description: "Browse the SuperNova collection of everyday essentials." };
export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; sort?: string }> }) {
  const params = await searchParams;
  return <ProductListing initialQuery={params.q || ""} initialCategory={params.category || ""} initialSort={params.sort || "relevance"}/>;
}
