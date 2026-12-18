export type Product = {
  id: string;
  title: string;
  slug: string;
  sku: string;
  description: string;
  price: number;
  compareAtPrice: number;
  discountPct: number;
  ratingAverage: number;
  reviewCount: number;
  stock: number;
  category: string;
  brand: string;
  brandSlug?: string;
  image: string;
  gallery?: string[];
  featured?: boolean;
};

export const categories = [
  { name: "Electronics", slug: "electronics", caption: "Everyday upgrades", image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=700" },
  { name: "Fashion", slug: "fashion", caption: "Your daily edit", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700" },
  { name: "Home & Living", slug: "home-living", caption: "Make it yours", image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=700" },
  { name: "Beauty", slug: "beauty", caption: "Little rituals", image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=700" }
];

export const products: Product[] = [
  { id: "p1", title: "Studio Wireless Headphones", slug: "studio-wireless-headphones", sku: "SN-AUD-001", description: "Comfort-first wireless headphones with balanced sound, soft cushions and all-day battery life. Designed for music, study and travel.", price: 3499, compareAtPrice: 4999, discountPct: 30, ratingAverage: 4.8, reviewCount: 248, stock: 42, category: "Electronics", brand: "NovaTech", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900", featured: true },
  { id: "p2", title: "Everyday Smart Watch", slug: "everyday-smart-watch", sku: "SN-WCH-002", description: "A clean everyday smartwatch with activity insights, notifications and a bright display in a lightweight, comfortable design.", price: 4299, compareAtPrice: 5999, discountPct: 28, ratingAverage: 4.7, reviewCount: 184, stock: 27, category: "Electronics", brand: "NovaTech", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900", featured: true },
  { id: "p3", title: "Minimal Leather Sneakers", slug: "minimal-leather-sneakers", sku: "SN-FAS-003", description: "Versatile low-profile sneakers with a clean silhouette, cushioned footbed and durable everyday construction.", price: 2199, compareAtPrice: 2999, discountPct: 27, ratingAverage: 4.6, reviewCount: 92, stock: 64, category: "Fashion", brand: "UrbanForm", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900", featured: true },
  { id: "p4", title: "Ceramic Table Lamp", slug: "ceramic-table-lamp", sku: "SN-HOM-004", description: "A warm, sculptural ceramic table lamp that adds soft ambient lighting to bedside tables, desks and reading corners.", price: 1599, compareAtPrice: 2199, discountPct: 27, ratingAverage: 4.5, reviewCount: 76, stock: 18, category: "Home & Living", brand: "CasaLiving", image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900" },
  { id: "p5", title: "Daily Skin Essentials Set", slug: "daily-skin-essentials-set", sku: "SN-BEA-005", description: "A simple daily care set with a gentle cleanser, hydrating moisturiser and lightweight skin-friendly essentials.", price: 899, compareAtPrice: 1299, discountPct: 31, ratingAverage: 4.7, reviewCount: 316, stock: 95, category: "Beauty", brand: "PureGlow", image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=900", featured: true },
  { id: "p6", title: "Compact Desk Speaker", slug: "compact-desk-speaker", sku: "SN-AUD-006", description: "Small desktop speakers with clear sound, a minimal footprint and simple controls for everyday listening.", price: 1899, compareAtPrice: 2499, discountPct: 24, ratingAverage: 4.4, reviewCount: 58, stock: 31, category: "Electronics", brand: "NovaTech", image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=900" },
  { id: "p7", title: "Soft Knit Everyday Layer", slug: "soft-knit-everyday-layer", sku: "SN-FAS-007", description: "A soft, versatile knit layer made for easy everyday styling with a relaxed, comfortable fit.", price: 1799, compareAtPrice: 2499, discountPct: 28, ratingAverage: 4.5, reviewCount: 113, stock: 52, category: "Fashion", brand: "UrbanForm", image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=900" },
  { id: "p8", title: "Modern Ceramic Vase", slug: "modern-ceramic-vase", sku: "SN-HOM-008", description: "A minimal ceramic accent piece that brings a quiet, considered detail to shelves and side tables.", price: 799, compareAtPrice: 1099, discountPct: 27, ratingAverage: 4.6, reviewCount: 42, stock: 70, category: "Home & Living", brand: "CasaLiving", image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=900" },
  { id: "p9", title: "Portable Bluetooth Speaker", slug: "portable-bluetooth-speaker", sku: "SN-AUD-009", description: "A compact wireless speaker with room-filling sound, simple pairing and a travel-ready design for daily listening.", price: 1299, compareAtPrice: 1899, discountPct: 32, ratingAverage: 4.6, reviewCount: 137, stock: 58, category: "Electronics", brand: "NovaTech", image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=900" },
  { id: "p10", title: "Everyday Canvas Backpack", slug: "everyday-canvas-backpack", sku: "SN-FAS-010", description: "A practical everyday backpack with roomy storage, comfortable straps and a clean, versatile silhouette.", price: 1499, compareAtPrice: 2199, discountPct: 32, ratingAverage: 4.5, reviewCount: 88, stock: 36, category: "Fashion", brand: "UrbanForm", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900" },
  { id: "p11", title: "Minimal Glass Water Bottle", slug: "minimal-glass-water-bottle", sku: "SN-HOM-011", description: "A reusable glass bottle with a simple shape and protective sleeve, made for desks, commutes and everyday hydration.", price: 499, compareAtPrice: 699, discountPct: 29, ratingAverage: 4.4, reviewCount: 64, stock: 110, category: "Home & Living", brand: "CasaLiving", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=900" },
  { id: "p12", title: "Glow Daily Care Kit", slug: "glow-daily-care-kit", sku: "SN-BEA-012", description: "A simple care bundle with everyday essentials in travel-friendly sizes for a tidy daily routine.", price: 749, compareAtPrice: 999, discountPct: 25, ratingAverage: 4.5, reviewCount: 153, stock: 47, category: "Beauty", brand: "PureGlow", image: "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?w=900" },
  { id: "p13", title: "Precision Wireless Mouse", slug: "precision-wireless-mouse", sku: "SN-TEC-013", description: "A comfortable wireless mouse with responsive tracking and a clean shape for work, study and everyday browsing.", price: 899, compareAtPrice: 1299, discountPct: 31, ratingAverage: 4.6, reviewCount: 201, stock: 72, category: "Electronics", brand: "NovaTech", image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=900" },
  { id: "p14", title: "Classic Cotton Overshirt", slug: "classic-cotton-overshirt", sku: "SN-FAS-014", description: "An easy-to-layer cotton overshirt with a relaxed shape and timeless everyday styling.", price: 1199, compareAtPrice: 1699, discountPct: 29, ratingAverage: 4.3, reviewCount: 57, stock: 28, category: "Fashion", brand: "UrbanForm", image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=900" },
  { id: "p15", title: "Nordic Storage Organizer", slug: "nordic-storage-organizer", sku: "SN-HOM-015", description: "A clean storage organizer that keeps smaller everyday items arranged on shelves, desks and bedside tables.", price: 649, compareAtPrice: 899, discountPct: 28, ratingAverage: 4.5, reviewCount: 49, stock: 84, category: "Home & Living", brand: "CasaLiving", image: "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=900" },
  { id: "p16", title: "Fresh Everyday Fragrance Mist", slug: "fresh-everyday-fragrance-mist", sku: "SN-BEA-016", description: "A light everyday fragrance mist with a fresh character and an easy-to-carry bottle.", price: 599, compareAtPrice: 799, discountPct: 25, ratingAverage: 4.4, reviewCount: 91, stock: 63, category: "Beauty", brand: "PureGlow", image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?w=900" }
];

export const getProduct = (slug: string) => products.find((product) => product.slug === slug);
export const formatPrice = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
