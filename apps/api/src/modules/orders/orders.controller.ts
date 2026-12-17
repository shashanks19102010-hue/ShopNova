import { routeParam } from "../../utils/route-param";
import type { Request, Response } from "express";
import { ordersService } from "./orders.service";
export const ordersController = {
  async create(req: Request, res: Response) { const order = await ordersService.create(req.user!.id, { ...req.body, idempotencyKey: req.get("idempotency-key") || undefined }); res.status(201).json({ success: true, data: order }); },
  async list(req: Request, res: Response) { res.json({ success: true, data: await ordersService.list(req.user!.id) }); },
  async get(req: Request, res: Response) { res.json({ success: true, data: await ordersService.get(req.user!.id, routeParam(req, "id"), req.user!.role === "ADMIN") }); },
  async cancel(req: Request, res: Response) { res.json({ success: true, data: await ordersService.cancel(req.user!.id, routeParam(req, "id")) }); },
};
