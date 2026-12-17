import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const categories = [
    { name: "Electronics", slug: "electronics", imageUrl: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600" },
    { name: "Fashion", slug: "fashion", imageUrl: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600" },
    { name: "Home & Living", slug: "home-living", imageUrl: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600" },
    { name: "Beauty", slug: "beauty", imageUrl: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600" },
  ];
  const categoryMap = new Map<string, string>();
  for (const category of categories) {
    const saved = await prisma.category.upsert({ where: { slug: category.slug }, update: category, create: category });
    categoryMap.set(category.slug, saved.id);
  }
  const brandNames = ["NovaTech", "UrbanForm", "CasaLiving", "PureGlow"];
  const brandMap = new Map<string, string>();
  for (const name of brandNames) {
    const slug = name.toLowerCase();
    const saved = await prisma.brand.upsert({ where: { slug }, update: {}, create: { name, slug } });
    brandMap.set(slug, saved.id);
  }
  const sampleProducts = [
    { title: "Studio Wireless Headphones", slug: "studio-wireless-headphones", sku: "SN-AUD-001", description: "Comfort-first wireless headphones with balanced sound, soft cushions and all-day battery life. Designed for music, study and travel.", price: "3499.00", compareAtPrice: "4999.00", discountPct: 30, stock: 42, categorySlug: "electronics", brandSlug: "novatech", featured: true, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900" },
    { title: "Everyday Smart Watch", slug: "everyday-smart-watch", sku: "SN-WCH-002", description: "A clean everyday smartwatch with activity insights, notifications and a bright display in a lightweight, comfortable design.", price: "4299.00", compareAtPrice: "5999.00", discountPct: 28, stock: 27, categorySlug: "electronics", brandSlug: "novatech", featured: true, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900" },
    { title: "Minimal Leather Sneakers", slug: "minimal-leather-sneakers", sku: "SN-FAS-003", description: "Versatile low-profile sneakers with a clean silhouette, cushioned footbed and durable everyday construction.", price: "2199.00", compareAtPrice: "2999.00", discountPct: 27, stock: 64, categorySlug: "fashion", brandSlug: "urbanform", featured: true, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900" },
    { title: "Ceramic Table Lamp", slug: "ceramic-table-lamp", sku: "SN-HOM-004", description: "A warm, sculptural ceramic table lamp that adds soft ambient lighting to bedside tables, desks and reading corners.", price: "1599.00", compareAtPrice: "2199.00", discountPct: 27, stock: 18, categorySlug: "home-living", brandSlug: "casaliving", featured: false, image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900" },
    { title: "Daily Skin Essentials Set", slug: "daily-skin-essentials-set", sku: "SN-BEA-005", description: "A simple daily care set with a gentle cleanser, hydrating moisturiser and lightweight skin-friendly essentials.", price: "899.00", compareAtPrice: "1299.00", discountPct: 31, stock: 95, categorySlug: "beauty", brandSlug: "pureglow", featured: true, image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=900" },
    { title: "Compact Desk Speaker", slug: "compact-desk-speaker", sku: "SN-AUD-006", description: "Small desktop speakers with clear sound, a minimal footprint and simple controls for everyday listening.", price: "1899.00", compareAtPrice: "2499.00", discountPct: 24, stock: 31, categorySlug: "electronics", brandSlug: "novatech", featured: false, image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=900" },
  ];
  for (const item of sampleProducts) {
    const { categorySlug, brandSlug, image, featured, ...data } = item;
    const product = await prisma.product.upsert({
      where: { slug: item.slug }, update: {},
      create: { ...data, price: data.price, compareAtPrice: data.compareAtPrice, categoryId: categoryMap.get(categorySlug)!, brandId: brandMap.get(brandSlug)!, isFeatured: featured, publishedAt: new Date(), images: { create: { url: image, alt: item.title, isPrimary: true } } },
    });
    console.info(`seeded ${product.slug}`);
  }

  await prisma.banner.deleteMany({ where: { title: "Make room for more" } });
  await prisma.banner.create({ data: { title: "Make room for more", subtitle: "Thoughtful picks for everyday living.", imageUrl: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600", href: "/products", placement: "HOME_HERO", sortOrder: 0, isActive: true } });
  await prisma.coupon.upsert({ where: { code: "WELCOME10" }, update: {}, create: { code: "WELCOME10", description: "A welcome saving on your first order", discountType: "PERCENT", discountValue: "10", maxDiscount: "500", minOrderAmount: "999", perUserLimit: 1, expiresAt: new Date(Date.now() + 90 * 86400000), isActive: true } });

  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    if (adminPassword.length < 10) throw new Error("SEED_ADMIN_PASSWORD must be at least 10 characters");
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.user.upsert({ where: { email: adminEmail.toLowerCase() }, update: { role: "ADMIN", passwordHash }, create: { name: "SuperNova Admin", email: adminEmail.toLowerCase(), passwordHash, role: "ADMIN", cart: { create: {} }, wishlist: { create: {} } } });
    console.info(`admin account ready for ${adminEmail.toLowerCase()}`);
  } else {
    console.info("SEED_ADMIN_PASSWORD not set; sample admin account was skipped.");
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(async () => { await prisma.$disconnect(); });
