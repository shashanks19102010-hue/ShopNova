import { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { cacheGet, cacheSet } from "../../lib/redis";
import { notFound } from "../../utils/errors";
import type { ProductQuery } from "@supernova/shared";
const productCard = { id: true, title: true, slug: true, sku: true, price: true, compareAtPrice: true, discountPct: true, ratingAverage: true, reviewCount: true, stock: true, isFeatured: true, images: { orderBy: { sortOrder: "asc" as const }, take: 1 }, category: { select: { name: true, slug: true } }, brand: { select: { name: true, slug: true } } };
export const productsService = {
  async list(query: ProductQuery) {
    const cacheKey = `products:${JSON.stringify(query)}`;
    const cached = await cacheGet<{ items: unknown[]; pagination: unknown }>(cacheKey);
    if (cached) return cached;
    const where: Prisma.ProductWhereInput = { isActive: true };
    if (query.q) where.OR = [{ title: { contains: query.q, mode: "insensitive" } }, { description: { contains: query.q, mode: "insensitive" } }, { tags: { has: query.q.toLowerCase() } }, { sku: { contains: query.q, mode: "insensitive" } }];
    if (query.category) where.category = { slug: query.category };
    if (query.brand) where.brand = { slug: query.brand };
    if (query.minPrice !== undefined || query.maxPrice !== undefined) where.price = { ...(query.minPrice !== undefined ? { gte: new Prisma.Decimal(query.minPrice) } : {}), ...(query.maxPrice !== undefined ? { lte: new Prisma.Decimal(query.maxPrice) } : {}) };
    if (query.minRating !== undefined) where.ratingAverage = { gte: new Prisma.Decimal(query.minRating) };
    if (query.minDiscount !== undefined) where.discountPct = { gte: query.minDiscount };
    const orderByMap: Record<ProductQuery["sort"], Prisma.ProductOrderByWithRelationInput[]> = {
      "price-asc": [{ price: "asc" }, { createdAt: "desc" }], "price-desc": [{ price: "desc" }, { createdAt: "desc" }],
      newest: [{ publishedAt: "desc" }, { createdAt: "desc" }], popular: [{ reviewCount: "desc" }, { ratingAverage: "desc" }],
      rating: [{ ratingAverage: "desc" }, { reviewCount: "desc" }], relevance: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
    };
    const orderBy = orderByMap[query.sort];
    const skip = (query.page - 1) * query.limit;
    const [items, total] = await prisma.$transaction([prisma.product.findMany({ where, select: productCard, orderBy, skip, take: query.limit }), prisma.product.count({ where })]);
    const response = { items, pagination: { page: query.page, limit: query.limit, total, pages: Math.ceil(total / query.limit), hasNextPage: skip + items.length < total } };
    await cacheSet(cacheKey, response, 30);
    return response;
  },
  async bySlug(slug: string) {
    const product = await prisma.product.findFirst({ where: { slug, isActive: true }, include: { images: { orderBy: { sortOrder: "asc" } }, variants: { where: { isActive: true }, orderBy: { name: "asc" } }, category: true, subCategory: true, brand: true, reviews: { where: { isPublished: true }, orderBy: { createdAt: "desc" }, take: 10, include: { user: { select: { name: true } } } } } });
    if (!product) throw notFound("Product not found");
    return product;
  },
  async suggestions(q: string) {
    if (q.trim().length < 2) return [];
    const [products, categories] = await Promise.all([prisma.product.findMany({ where: { isActive: true, title: { contains: q, mode: "insensitive" } }, select: { title: true, slug: true }, take: 6, orderBy: { reviewCount: "desc" } }), prisma.category.findMany({ where: { isActive: true, name: { contains: q, mode: "insensitive" } }, select: { name: true, slug: true }, take: 3 })]);
    return [...products.map((item) => ({ type: "product" as const, label: item.title, href: `/product/${item.slug}` })), ...categories.map((item) => ({ type: "category" as const, label: item.name, href: `/products?category=${item.slug}` }))];
  },
  async related(productId: string, categoryId: string) {
    return prisma.product.findMany({ where: { isActive: true, categoryId, id: { not: productId } }, select: productCard, take: 8, orderBy: [{ ratingAverage: "desc" }, { reviewCount: "desc" }] });
  },
};
