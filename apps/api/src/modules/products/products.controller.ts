import { routeParam } from "../../utils/route-param";
import type { Request, Response } from "express";
import { productsService } from "./products.service";
import { prisma } from "../../lib/prisma";
import type { ProductQuery } from "@supernova/shared";
export const productsController = {
  async list(req: Request, res: Response) { const query = req.query as unknown as ProductQuery; res.json({ success: true, data: await productsService.list(query) }); },
  async detail(req: Request, res: Response) { const product = await productsService.bySlug(routeParam(req, "slug")); if (req.user) await prisma.productView.create({ data: { userId: req.user.id, productId: product.id } }).catch(() => undefined); res.json({ success: true, data: product }); },
  async suggestions(req: Request, res: Response) { res.json({ success: true, data: await productsService.suggestions(String(req.query.q || "")) }); },
  async related(req: Request, res: Response) { const product = await productsService.bySlug(routeParam(req, "slug")); res.json({ success: true, data: await productsService.related(product.id, product.categoryId) }); },
};
