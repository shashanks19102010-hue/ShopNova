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
        <h3 className="mb-3 text-[10px] font-bold uppercase tracking-[.16em] text-[#607089]">Category</h3>
        <div className="space-y-1.5 text-sm">
          <label className="flex cursor-pointer items-center gap-2 py-1.5 text-[#334866]"><input type="radio" name="category" checked={category === ""} onChange={() => setCategory("")} className="accent-brand-600" />All categories</label>
          {categories.map((item) => <label key={item.slug} className="flex cursor-pointer items-center gap-2 py-1.5 text-[#334866]"><input type="radio" name="category" checked={category === item.slug} onChange={() => setCategory(item.slug)} className="accent-brand-600" />{item.name}</label>)}
        </div>
      </div>
      <div>
        <h3 className="mb-3 text-[10px] font-bold uppercase tracking-[.16em] text-[#607089]">Brand</h3>
        <select aria-label="Brand" value={brand} onChange={(event) => setBrand(event.target.value)} className="form-input"><option value="">All brands</option>{Array.from(new Set(products.map((product) => product.brand))).sort().map((name) => <option key={name}>{name}</option>)}</select>
      </div>
      <div>
        <div className="mb-3 flex justify-between text-xs"><span className="font-semibold text-[#334866]">Maximum price</span><span className="font-semibold text-[#1557C0]">₹{maxPrice.toLocaleString("en-IN")}</span></div>
        <input aria-label="Maximum price" type="range" min="500" max={catalogueCeiling} step="250" value={maxPrice} onChange={(event) => setMaxPrice(Number(event.target.value))} className="w-full accent-brand-600" />
        <div className="mt-1 flex justify-between text-[10px] text-[#9AA8BD]"><span>₹500</span><span>₹{catalogueCeiling.toLocaleString("en-IN")}+</span></div>
      </div>
      <div>
        <h3 className="mb-3 text-[10px] font-bold uppercase tracking-[.16em] text-[#607089]">Customer rating</h3>
        <div className="space-y-2">{[4, 3, 2].map((rating) => <label key={rating} className="flex cursor-pointer items-center gap-2 text-sm text-[#334866]"><input type="radio" name="rating" checked={minRating === rating} onChange={() => setMinRating(rating)} className="accent-brand-600" />{rating}+ stars</label>)}</div>
      </div>
      <div>
        <h3 className="mb-3 text-[10px] font-bold uppercase tracking-[.16em] text-[#607089]">Discount</h3>
        <select aria-label="Discount" value={discount} onChange={(event) => setDiscount(Number(event.target.value))} className="form-input"><option value={0}>Any discount</option><option value={10}>10% or more</option><option value={20}>20% or more</option><option value={30}>30% or more</option></select>
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-xs text-[#334866]"><input type="checkbox" checked={inStockOnly} onChange={(event) => setInStockOnly(event.target.checked)} className="h-4 w-4 accent-brand-600" />In-stock products only</label>
      <button type="button" onClick={clearFilters} className="inline-flex items-center gap-2 border-b border-[#C7D3E4] pb-1 text-[10px] font-bold uppercase tracking-[.13em] text-[#1557C0]"><RotateCcw size={12} /> Clear filters</button>
    </div>
  );

  return (
    <div className="container-shell py-9 sm:py-12">
      <div className="mb-9 border-b border-[#DCE4F0] pb-7 sm:mb-10 sm:pb-9">
        <p className="eyebrow">Shop Nova / The collection</p>
        <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div><h1 className="font-editorial text-4xl font-normal tracking-[-.04em] text-[#14243D] sm:text-5xl">A considered collection.</h1><p className="mt-3 max-w-xl text-sm leading-6 text-[#607089]">Useful things, thoughtful details and everyday favourites — gathered in one place.</p></div>
          <div className="flex gap-2"><Button variant="outline" size="sm" className="lg:hidden" onClick={() => setMobileFilters(true)}><SlidersHorizontal size={14} /> Filters {activeFilterCount > 0 && <span className="ml-1 text-[10px]">({activeFilterCount})</span>}</Button><select aria-label="Sort products" value={sort} onChange={(event) => setSort(event.target.value)} className="form-input h-10 w-40 bg-transparent sm:w-48"><option value="relevance">Recommended</option><option value="popular">Most popular</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="discount">Biggest discount</option><option value="newest">Newest first</option></select></div>
        </div>
      </div>
      <div className="mb-7 flex gap-5 overflow-x-auto border-b border-[#E4EAF3] pb-3">
        <button type="button" onClick={() => setCategory("")} className={"shrink-0 border-b pb-2 text-[10px] font-bold uppercase tracking-[.14em] transition " + (!category ? "border-[#1557C0] text-[#1557C0]" : "border-transparent text-[#8391A7] hover:text-[#14243D]")}>Everything</button>
        {categories.map((item) => <button type="button" key={item.slug} onClick={() => setCategory(category === item.slug ? "" : item.slug)} className={"shrink-0 border-b pb-2 text-[10px] font-bold uppercase tracking-[.14em] transition " + (category === item.slug ? "border-[#1557C0] text-[#1557C0]" : "border-transparent text-[#8391A7] hover:text-[#14243D]")}>{item.name}</button>)}
      </div>
      <div className="grid gap-8 lg:grid-cols-[210px_1fr] lg:gap-10">
        <aside className="hidden h-fit border-t border-[#DCE4F0] pt-5 lg:block">{filterPanel}</aside>
        <div className="min-w-0">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <label className="relative block w-full max-w-xs"><Search className="absolute left-0 top-1/2 -translate-y-1/2 text-[#8391A7]" size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the collection" aria-label="Search this collection" className="h-10 w-full border-b border-[#DCE4F0] bg-transparent pl-7 pr-2 text-xs outline-none placeholder:text-[#9AA8BD] focus:border-[#1557C0]" /></label>
            <div className="flex items-center gap-3 text-[10px] text-[#8391A7]"><span><b className="font-semibold text-[#4c5045]">{filtered.length}</b> items</span>{activeFilterCount > 0 && <button type="button" onClick={clearFilters} className="inline-flex items-center gap-1 font-bold uppercase tracking-wider text-[#1557C0]"><X size={12} /> Clear</button>}</div>
          </div>
          {filtered.length ? <ProductGrid items={filtered} /> : <div className="border-y border-[#DCE4F0] px-6 py-16 text-center"><p className="eyebrow">No matches</p><h2 className="font-editorial mt-3 text-2xl font-normal text-[#14243D]">Nothing here just yet.</h2><p className="mt-2 text-sm text-[#607089]">Try a different search or remove a few filters.</p><Button className="mt-5" onClick={() => { setQuery(""); clearFilters(); }}>Show everything <Check size={14} /></Button></div>}
        </div>
      </div>
      {mobileFilters && (
        <div className="fixed inset-0 z-50 bg-[#181c16]/45 p-3 sm:p-4" onClick={() => setMobileFilters(false)}>
          <div className="ml-auto h-full max-w-sm overflow-y-auto bg-[#F7F9FD] p-5 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="mb-6 flex items-center justify-between"><div><p className="eyebrow">Refine the collection</p><h2 className="font-editorial mt-1 text-2xl font-normal text-[#14243D]">Filters</h2></div><button type="button" onClick={() => setMobileFilters(false)} aria-label="Close filters" className="p-2 text-[#334866]"><X size={18} /></button></div>
            {filterPanel}
            <Button className="mt-6 w-full" onClick={() => setMobileFilters(false)}>Show {filtered.length} items</Button>
          </div>
        </div>
      )}
    </div>
  );
}
