"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Search, ShoppingBag, Heart, UserRound, Menu, X, Sun, Moon, ChevronDown, PackageSearch } from "lucide-react";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { apiFetch } from "@/lib/api";
import { products } from "@/lib/catalog";

type Suggestion = { type: "product" | "category"; label: string; href: string };
const categoryLinks = [
  { label: "Electronics", slug: "electronics" },
  { label: "Fashion", slug: "fashion" },
  { label: "Home & Living", slug: "home-living" },
  { label: "Beauty", slug: "beauty" }
];

export function Header() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const count = useCartStore((s) => s.count());
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const value = query.trim();
    if (value.length < 2) { setSuggestions([]); return; }
    const local = products
      .filter((item) => (item.title + " " + item.brand + " " + item.category).toLowerCase().includes(value.toLowerCase()))
      .slice(0, 6)
      .map((item) => ({ type: "product" as const, label: item.title, href: "/product/" + item.slug }));
    setSuggestions(local);
    let active = true;
    const timeout = window.setTimeout(() => {
      apiFetch<Suggestion[]>("/products/search/suggestions?q=" + encodeURIComponent(value), { auth: false })
        .then((items) => { if (active && items.length) setSuggestions(items.slice(0, 7)); })
        .catch(() => undefined);
    }, 220);
    return () => { active = false; window.clearTimeout(timeout); };
  }, [query]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const value = query.trim();
    if (value) { setFocused(false); router.push("/products?q=" + encodeURIComponent(value)); }
  }

  const suggestionsMenu = focused && suggestions.length > 0 ? (
    <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-slate-100 bg-white p-2 shadow-lift">
      {suggestions.map((item) => (
        <Link key={item.type + "-" + item.href} onClick={() => { setFocused(false); setQuery(item.label); }} href={item.href} className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-brand-50 hover:text-brand-700">
          <span className="flex items-center gap-2"><Search size={13} className="text-slate-400" />{item.label}</span>
          <span className="text-[9px] font-black uppercase tracking-widest text-slate-300">{item.type}</span>
        </Link>
      ))}
    </div>
  ) : null;

  const searchForm = (
    <form onSubmit={submit} className="relative min-w-0 flex-1">
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
      <input value={query} onFocus={() => setFocused(true)} onChange={(event) => setQuery(event.target.value)} placeholder="Search products, brands and more..." aria-label="Search products" className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-24 text-sm outline-none transition focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-100 sm:h-12 sm:rounded-2xl" />
      <button type="submit" className="absolute right-1.5 top-1/2 h-9 -translate-y-1/2 rounded-lg bg-brand-600 px-4 text-xs font-extrabold text-white transition hover:bg-brand-700">Search</button>
      {suggestionsMenu}
    </form>
  );

  return (
    <>
      <div className="market-strip hidden text-white md:block">
        <div className="container-shell flex h-8 items-center justify-between text-[10px] font-semibold tracking-wide">
          <span className="flex items-center gap-2"><PackageSearch size={13} /> Discover something good today.</span>
          <div className="flex items-center gap-5"><span>Free delivery over ₹999</span><Link href="/orders" className="hover:text-white/75">Track your order</Link><Link href="/account" className="hover:text-white/75">Help & support</Link></div>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur-xl">
        <div className="container-shell flex min-h-[68px] items-center gap-3 py-2 md:min-h-[76px] md:gap-5">
          <button type="button" className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X size={21} /> : <Menu size={21} />}</button>
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <Image src="/brand/shop-nova-logo.svg" alt="Shop Nova logo" width={42} height={42} priority className="h-10 w-10 object-contain sm:h-11 sm:w-11" />
            <span className="text-[19px] font-black tracking-[-.06em] text-slate-950 sm:text-[22px]">Shop <span className="text-brand-600">Nova</span></span>
          </Link>
          <div className="hidden min-w-0 flex-1 md:flex">{searchForm}</div>
          <nav className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
            <button type="button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="nav-icon hidden sm:inline-flex" aria-label="Toggle dark mode">{theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}</button>
            <Link href="/wishlist" className="nav-icon" aria-label="Wishlist">
              <span className="relative"><Heart size={19} />{wishlistCount > 0 && <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent-500 px-1 text-[9px] font-black text-white">{wishlistCount}</span>}</span>
              <span className="hidden xl:inline">Wishlist</span>
            </Link>
            <Link href="/account" className="nav-icon" aria-label="Account"><UserRound size={19} /><span className="hidden xl:inline">Account</span></Link>
            <Link href="/cart" className="nav-icon" aria-label="Shopping cart">
              <span className="relative"><ShoppingBag size={19} />{count > 0 && <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent-500 px-1 text-[9px] font-black text-white">{count}</span>}</span>
              <span className="hidden xl:inline">Cart</span>
            </Link>
          </nav>
        </div>
        <div className="border-t border-slate-100 md:hidden">
          <div className="container-shell py-2">{searchForm}</div>
        </div>
        <div className="hidden border-t border-slate-100 lg:block">
          <nav className="container-shell flex h-10 items-center gap-7 text-xs font-bold text-slate-600">
            <Link href="/products" className="inline-flex items-center gap-1 text-brand-700 hover:text-brand-600">Shop all <ChevronDown size={13} /></Link>
            {categoryLinks.map((item) => <Link key={item.slug} href={"/products?category=" + item.slug} className="transition hover:text-brand-600">{item.label}</Link>)}
            <Link href="/products?sort=popular" className="ml-auto text-accent-600 hover:text-accent-700">Popular picks</Link>
          </nav>
        </div>
        {menuOpen && (
          <div className="border-t border-slate-100 bg-white p-4 shadow-soft md:hidden">
            <div className="container-shell grid grid-cols-2 gap-2">
              <Link onClick={() => setMenuOpen(false)} href="/products" className="col-span-2 rounded-xl bg-brand-50 px-4 py-3 text-sm font-extrabold text-brand-700">Shop all products</Link>
              {categoryLinks.map((item) => <Link key={item.slug} onClick={() => setMenuOpen(false)} href={"/products?category=" + item.slug} className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">{item.label}</Link>)}
              <Link onClick={() => setMenuOpen(false)} href="/orders" className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">Orders</Link>
              <Link onClick={() => setMenuOpen(false)} href="/account" className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">Your account</Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
