"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X, Check, RotateCcw } from "lucide-react";
import { categories, type Product } from "@/lib/catalog";
import { ProductGrid } from "@/components/store/product-grid";
import { Button } from "@/components/ui/button";

type ProductListingProps = {
  products: Product[];
  initialQuery?: string;
  initialCategory?: string;
  initialSort?: string;
};

export function ProductListing({ products, initialQuery = "", initialCategory = "", initialSort = "relevance" }: ProductListingProps) {
  const catalogueCeiling = Math.max(10000, ...products.map((product) => product.price));
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [brand, setBrand] = useState("");
  const [maxPrice, setMaxPrice] = useState(catalogueCeiling);
  const [minRating, setMinRating] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState(initialSort);
  const [mobileFilters, setMobileFilters] = useState(false);

  const filtered = useMemo(() => {
    const rows = products.filter((product) => {
      const normalizedCategory = product.category.toLowerCase().replaceAll(" & ", "-").replaceAll(" ", "-");
      const matchesQuery = !query || (product.title + " " + product.brand + " " + product.category).toLowerCase().includes(query.toLowerCase());
      return matchesQuery
        && (!category || normalizedCategory === category)
        && (!brand || product.brand === brand)
        && product.price <= maxPrice
        && product.ratingAverage >= minRating
        && product.discountPct >= discount
        && (!inStockOnly || product.stock > 0);
    });
    return rows.sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "popular") return b.reviewCount - a.reviewCount;
      if (sort === "newest") return b.id.localeCompare(a.id);
      if (sort === "discount") return b.discountPct - a.discountPct;
      return 0;
    });
  }, [products, query, category, brand, maxPrice, minRating, discount, inStockOnly, sort]);

  const activeFilterCount = Number(Boolean(category)) + Number(Boolean(brand)) + Number(maxPrice < catalogueCeiling) + Number(minRating > 0) + Number(discount > 0) + Number(inStockOnly);
  function clearFilters() {
    setCategory("");
    setBrand("");
    setMaxPrice(catalogueCeiling);
    setMinRating(0);
    setDiscount(0);
    setInStockOnly(false);
  }

  const filterPanel = (
    <div className="space-y-6">
      <div>
        <div className="mb-3 flex items-center justify-between"><h3 className="text-sm font-extrabold text-slate-900">Categories</h3><span className="text-[10px] font-bold text-slate-400">{categories.length + 1}</span></div>
        <div className="space-y-1.5 text-sm">
          <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-slate-700 transition hover:bg-brand-50"><input type="radio" name="category" checked={category === ""} onChange={() => setCategory("")} className="accent-brand-600" />All categories</label>
          {categories.map((item) => <label key={item.slug} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 capitalize text-slate-700 transition hover:bg-brand-50"><input type="radio" name="category" checked={category === item.slug} onChange={() => setCategory(item.slug)} className="accent-brand-600" />{item.name}</label>)}
        </div>
      </div>
      <div>
        <h3 className="mb-3 text-sm font-extrabold text-slate-900">Brand</h3>
        <select aria-label="Brand" value={brand} onChange={(event) => setBrand(event.target.value)} className="form-input"><option value="">All brands</option>{Array.from(new Set(products.map((product) => product.brand))).sort().map((name) => <option key={name}>{name}</option>)}</select>
      </div>
      <div>
        <div className="mb-3 flex justify-between text-sm font-extrabold text-slate-900"><span>Maximum price</span><span className="text-brand-700">₹{maxPrice.toLocaleString("en-IN")}</span></div>
        <input aria-label="Maximum price" type="range" min="500" max={catalogueCeiling} step="250" value={maxPrice} onChange={(event) => setMaxPrice(Number(event.target.value))} className="w-full accent-brand-600" />
        <div className="mt-1 flex justify-between text-[10px] font-medium text-slate-400"><span>₹500</span><span>₹{catalogueCeiling.toLocaleString("en-IN")}+</span></div>
      </div>
      <div>
        <h3 className="mb-3 text-sm font-extrabold text-slate-900">Customer rating</h3>
        <div className="space-y-2">{[4, 3, 2].map((rating) => <label key={rating} className="flex cursor-pointer items-center gap-2 text-sm text-slate-700"><input type="radio" name="rating" checked={minRating === rating} onChange={() => setMinRating(rating)} className="accent-brand-600" />{rating}+ stars</label>)}</div>
      </div>
      <div>
        <h3 className="mb-3 text-sm font-extrabold text-slate-900">Discount</h3>
        <select aria-label="Discount" value={discount} onChange={(event) => setDiscount(Number(event.target.value))} className="form-input"><option value={0}>Any discount</option><option value={10}>10% or more</option><option value={20}>20% or more</option><option value={30}>30% or more</option></select>
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={inStockOnly} onChange={(event) => setInStockOnly(event.target.checked)} className="h-4 w-4 accent-brand-600" />Show in-stock products only</label>
      <Button variant="outline" className="w-full" onClick={clearFilters}><RotateCcw size={14} /> Clear filters</Button>
    </div>
  );

  return (
    <div className="container-shell py-8 sm:py-10">
      <div className="mb-7 rounded-3xl bg-gradient-to-r from-[#eef4ff] via-white to-[#fff3ed] px-5 py-6 sm:px-8 sm:py-8">
        <p className="eyebrow">Explore Shop Nova</p>
        <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div><h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Find your next favourite.</h1><p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">Compare products, narrow down your choices and discover something worth adding to your everyday.</p></div>
          <div className="flex gap-2"><Button variant="outline" size="sm" className="lg:hidden" onClick={() => setMobileFilters(true)}><SlidersHorizontal size={15} /> Filters {activeFilterCount > 0 && <span className="rounded-full bg-brand-600 px-1.5 py-0.5 text-[9px] text-white">{activeFilterCount}</span>}</Button><select aria-label="Sort products" value={sort} onChange={(event) => setSort(event.target.value)} className="form-input h-10 w-40 bg-white sm:w-48"><option value="relevance">Recommended</option><option value="popular">Most popular</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="discount">Biggest discount</option><option value="newest">Newest first</option></select></div>
        </div>
      </div>
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        <button type="button" onClick={() => setCategory("")} className={"shrink-0 rounded-full px-4 py-2 text-xs font-extrabold transition " + (!category ? "bg-brand-600 text-white shadow-sm" : "border border-slate-200 bg-white text-slate-600 hover:border-brand-200 hover:text-brand-700")}>All products</button>
        {categories.map((item) => <button type="button" key={item.slug} onClick={() => setCategory(category === item.slug ? "" : item.slug)} className={"shrink-0 rounded-full px-4 py-2 text-xs font-extrabold transition " + (category === item.slug ? "bg-brand-600 text-white shadow-sm" : "border border-slate-200 bg-white text-slate-600 hover:border-brand-200 hover:text-brand-700")}>{item.name}</button>)}
      </div>
      <div className="grid gap-7 lg:grid-cols-[236px_1fr]">
        <aside className="hidden h-fit rounded-2xl border border-slate-100 bg-white p-5 shadow-card lg:block">{filterPanel}</aside>
        <div className="min-w-0">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <label className="relative block w-full max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search this collection" aria-label="Search this collection" className="form-input pl-9" /></label>
            <div className="flex items-center gap-3 text-xs text-slate-500"><span><b className="text-slate-900">{filtered.length}</b> of {products.length} products</span>{activeFilterCount > 0 && <button type="button" onClick={clearFilters} className="inline-flex items-center gap-1 font-bold text-brand-600 hover:text-brand-700"><X size={13} /> Clear filters</button>}</div>
          </div>
          {filtered.length ? <ProductGrid items={filtered} /> : <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"><Search size={20} /></span><h2 className="mt-4 text-lg font-black text-slate-900">No products found</h2><p className="mt-2 text-sm text-slate-500">Try a different search or remove a few filters.</p><Button className="mt-5" onClick={() => { setQuery(""); clearFilters(); }}>Show all products <Check size={15} /></Button></div>}
        </div>
      </div>
      {mobileFilters && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 p-3 backdrop-blur-sm sm:p-4" onClick={() => setMobileFilters(false)}>
          <div className="ml-auto h-full max-w-sm overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="mb-6 flex items-center justify-between"><div><p className="eyebrow">Refine your search</p><h2 className="mt-1 text-lg font-black text-slate-950">Filters</h2></div><button type="button" onClick={() => setMobileFilters(false)} aria-label="Close filters" className="rounded-full bg-slate-100 p-2 text-slate-600"><X size={18} /></button></div>
            {filterPanel}
            <Button className="mt-6 w-full" onClick={() => setMobileFilters(false)}>Show {filtered.length} products</Button>
          </div>
        </div>
      )}
    </div>
  );
}
