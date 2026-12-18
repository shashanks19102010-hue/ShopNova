"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Search, ShoppingBag, Heart, UserRound, Menu, X, Sun, Moon } from "lucide-react";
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
    <div className="absolute left-0 right-0 top-full z-50 mt-2 border border-[#e7e5dd] bg-[#fffefa] p-2 shadow-soft">
      {suggestions.map((item) => (
        <Link key={item.type + "-" + item.href} onClick={() => { setFocused(false); setQuery(item.label); }} href={item.href} className="flex items-center justify-between px-3 py-2.5 text-xs text-[#52564c] transition hover:bg-[#f2f1eb] hover:text-[#20241d]">
          <span className="flex items-center gap-2"><Search size={12} className="text-[#8b8c82]" />{item.label}</span>
          <span className="text-[9px] uppercase tracking-widest text-[#a2a195]">{item.type}</span>
        </Link>
      ))}
    </div>
  ) : null;

  const searchForm = (
    <form onSubmit={submit} className="relative min-w-0 flex-1">
      <Search className="absolute left-0 top-1/2 -translate-y-1/2 text-[#8b8c82]" size={16} strokeWidth={1.5} />
      <input value={query} onFocus={() => setFocused(true)} onChange={(event) => setQuery(event.target.value)} placeholder="Search the collection" aria-label="Search products" className="h-10 w-full border-b border-[#deddd5] bg-transparent pl-7 pr-2 text-xs text-[#20241d] outline-none transition placeholder:text-[#a2a195] focus:border-[#4b5b3d]" />
      {suggestionsMenu}
    </form>
  );

  return (
    <>
      <div className="bg-[#273124] text-[#eae8df]">
        <div className="container-shell flex h-8 items-center justify-center text-[9px] font-medium tracking-[.13em] sm:justify-between">
          <span className="hidden sm:inline">A THOUGHTFUL EDIT OF EVERYDAY ESSENTIALS</span>
          <span>COMPLIMENTARY DELIVERY ON ORDERS OVER ₹999</span>
          <Link href="/orders" className="hidden hover:text-white sm:inline">TRACK YOUR ORDER</Link>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-[#e7e5dd] bg-[#f7f6f2]/95 backdrop-blur-xl">
        <div className="container-shell flex min-h-[68px] items-center gap-3 md:min-h-[82px] md:gap-7">
          <button type="button" className="p-2 text-[#52564c] hover:text-[#20241d] md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}</button>
          <Link href="/" className="flex shrink-0 items-center" aria-label="Shop Nova home">
            <Image src="/brand/shop-nova-logo.svg" alt="Shop Nova" width={190} height={42} priority className="h-auto w-[142px] object-contain sm:w-[166px] md:w-[190px] dark:brightness-0 dark:invert" />
          </Link>
          <div className="hidden max-w-[420px] flex-1 md:flex">{searchForm}</div>
          <nav className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-2">
            <button type="button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="nav-icon hidden sm:inline-flex" aria-label="Toggle dark mode">{theme === "dark" ? <Sun size={17} strokeWidth={1.5} /> : <Moon size={17} strokeWidth={1.5} />}</button>
            <Link href="/wishlist" className="nav-icon" aria-label="Wishlist"><span className="relative"><Heart size={18} strokeWidth={1.5} />{wishlistCount > 0 && <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#4b5b3d] px-1 text-[9px] text-white">{wishlistCount}</span>}</span><span className="hidden lg:inline">Saved</span></Link>
            <Link href="/account" className="nav-icon" aria-label="Account"><UserRound size={18} strokeWidth={1.5} /><span className="hidden lg:inline">Account</span></Link>
            <Link href="/cart" className="nav-icon" aria-label="Shopping cart"><span className="relative"><ShoppingBag size={18} strokeWidth={1.5} />{count > 0 && <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#a48143] px-1 text-[9px] text-white">{count}</span>}</span><span className="hidden lg:inline">Bag</span></Link>
          </nav>
        </div>
        <div className="border-t border-[#e7e5dd] md:hidden"><div className="container-shell py-2.5">{searchForm}</div></div>
        <div className="hidden border-t border-[#e7e5dd] md:block">
          <nav className="container-shell flex h-11 items-center justify-center gap-8 text-[10px] font-semibold uppercase tracking-[.14em] text-[#66695f]">
            <Link href="/products" className="transition hover:text-[#4b5b3d]">All objects</Link>
            {categoryLinks.map((item) => <Link key={item.slug} href={"/products?category=" + item.slug} className="transition hover:text-[#4b5b3d]">{item.label}</Link>)}
            <Link href="/products?sort=popular" className="text-[#8a7044] transition hover:text-[#20241d]">The edit</Link>
          </nav>
        </div>
        {menuOpen && (
          <div className="border-t border-[#e7e5dd] bg-[#f7f6f2] p-4 shadow-soft md:hidden">
            <nav className="container-shell flex flex-col gap-1">
              <Link onClick={() => setMenuOpen(false)} href="/products" className="border-b border-[#e7e5dd] py-3 text-xs font-bold uppercase tracking-[.14em] text-[#4b5b3d]">All objects</Link>
              {categoryLinks.map((item) => <Link key={item.slug} onClick={() => setMenuOpen(false)} href={"/products?category=" + item.slug} className="border-b border-[#e7e5dd] py-3 text-xs font-semibold text-[#52564c]">{item.label}</Link>)}
              <Link onClick={() => setMenuOpen(false)} href="/orders" className="py-3 text-xs font-semibold text-[#52564c]">Orders & tracking</Link>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
