"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Search, ShoppingBag, Heart, UserRound, Menu, X, Sun, Moon, ChevronDown } from "lucide-react";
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
  const count = useCartStore((state) => state.count());
  const wishlistCount = useWishlistStore((state) => state.items.length);
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const value = query.trim();
    if (value.length < 2) { setSuggestions([]); return; }
    const local = products.filter((item) => (item.title + " " + item.brand + " " + item.category).toLowerCase().includes(value.toLowerCase()))
      .slice(0, 6).map((item) => ({ type: "product" as const, label: item.title, href: "/product/" + item.slug }));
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
    <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-[#E4EAF3] bg-white p-2 shadow-lift">
      {suggestions.map((item) => (
        <Link key={item.type + "-" + item.href} onClick={() => { setFocused(false); setQuery(item.label); }} href={item.href} className="flex items-center justify-between rounded-lg px-3 py-2.5 text-xs text-[#334866] transition hover:bg-[#F2F7FF] hover:text-[#1557C0]">
          <span className="flex items-center gap-2"><Search size={13} className="text-[#8391A7]" />{item.label}</span>
          <span className="text-[9px] font-bold uppercase tracking-wider text-[#9AA8BD]">{item.type}</span>
        </Link>
      ))}
    </div>
  ) : null;

  const searchForm = (
    <form onSubmit={submit} className="relative flex min-w-0 flex-1 items-center rounded-xl border border-[#DCE4F0] bg-[#F7F9FD] transition focus-within:border-[#77A2E5] focus-within:bg-white focus-within:shadow-[0_0_0_3px_rgba(21,87,192,.08)]">
      <Search className="ml-3 shrink-0 text-[#607089]" size={17} />
      <input value={query} onFocus={() => setFocused(true)} onBlur={() => window.setTimeout(() => setFocused(false), 150)} onChange={(event) => setQuery(event.target.value)} placeholder="Search products, brands and more" aria-label="Search products" className="h-11 min-w-0 flex-1 bg-transparent px-3 text-xs text-[#14243D] outline-none placeholder:text-[#8391A7]" />
      <button type="submit" aria-label="Submit search" className="mr-1.5 flex h-8 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F97316] text-white transition hover:bg-[#E45A09]"><ArrowRightIcon /></button>
      {suggestionsMenu}
    </form>
  );

  return (
    <>
      <div className="bg-[#0B2453] text-white">
        <div className="container-shell flex h-8 items-center justify-center gap-3 text-[9px] font-semibold tracking-[.08em] sm:justify-between">
          <span className="hidden items-center gap-2 sm:inline-flex"><span className="h-1.5 w-1.5 rounded-full bg-[#F97316]" /> GOOD FINDS. BETTER EVERYDAY.</span>
          <span>FREE DELIVERY ON ORDERS OVER ₹999</span>
          <Link href="/orders" className="hidden transition hover:text-[#FFB47F] sm:inline">TRACK YOUR ORDER <span aria-hidden>↗</span></Link>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-[#E4EAF3] bg-white/95 shadow-[0_2px_10px_rgba(20,36,61,.035)] backdrop-blur-xl">
        <div className="container-shell flex min-h-[68px] items-center gap-3 md:min-h-[76px] md:gap-7">
          <button type="button" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#334866] transition hover:bg-[#F2F7FF] md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
          <Link href="/" className="flex shrink-0 items-center" aria-label="Shop Nova home">
            <Image src="/brand/shop-nova-logo.svg" alt="Shop Nova" width={190} height={42} priority className="h-auto w-[138px] object-contain sm:w-[160px] md:w-[178px]" />
          </Link>
          <div className="hidden max-w-[520px] flex-1 md:flex">{searchForm}</div>
          <nav className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
            <button type="button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="nav-icon hidden sm:inline-flex" aria-label="Toggle dark mode">{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button>
            <Link href="/wishlist" className="nav-icon" aria-label="Wishlist"><span className="relative"><Heart size={18} />{wishlistCount > 0 && <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F97316] px-1 text-[9px] font-bold text-white">{wishlistCount}</span>}</span><span className="hidden lg:inline">Wishlist</span></Link>
            <Link href="/account" className="nav-icon" aria-label="Account"><UserRound size={18} /><span className="hidden lg:inline">Account</span></Link>
            <Link href="/cart" className="nav-icon" aria-label="Shopping cart"><span className="relative"><ShoppingBag size={18} />{count > 0 && <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#1557C0] px-1 text-[9px] font-bold text-white">{count}</span>}</span><span className="hidden lg:inline">Cart</span></Link>
          </nav>
        </div>
        <div className="border-t border-[#EEF2F8] py-2.5 md:hidden"><div className="container-shell">{searchForm}</div></div>
        <div className="hidden border-t border-[#EEF2F8] md:block">
          <nav className="container-shell flex h-11 items-center justify-center gap-8 text-[11px] font-bold text-[#334866]">
            <Link href="/products" className="transition hover:text-[#1557C0]">All products</Link>
            {categoryLinks.map((item) => <Link key={item.slug} href={"/products?category=" + item.slug} className="transition hover:text-[#1557C0]">{item.label}</Link>)}
            <Link href="/products?sort=popular" className="inline-flex items-center gap-1 text-[#E45A09] transition hover:text-[#C44708]">Bestsellers <ChevronDown size={13} /></Link>
          </nav>
        </div>
        {menuOpen && (
          <div className="border-t border-[#E4EAF3] bg-white p-4 shadow-soft md:hidden">
            <nav className="container-shell flex flex-col gap-1">
              <Link onClick={() => setMenuOpen(false)} href="/products" className="rounded-lg px-3 py-3 text-sm font-bold text-[#1557C0] hover:bg-[#F2F7FF]">All products</Link>
              {categoryLinks.map((item) => <Link key={item.slug} onClick={() => setMenuOpen(false)} href={"/products?category=" + item.slug} className="rounded-lg px-3 py-3 text-sm font-medium text-[#334866] hover:bg-[#F2F7FF]">{item.label}</Link>)}
              <Link onClick={() => setMenuOpen(false)} href="/orders" className="rounded-lg px-3 py-3 text-sm font-medium text-[#334866] hover:bg-[#F2F7FF]">Orders & tracking</Link>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}

function ArrowRightIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7" /></svg>;
}
