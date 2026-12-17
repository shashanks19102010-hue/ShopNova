import { routeParam } from "../../utils/route-param";
import type { Request, Response } from "express";
import { cartService } from "./cart.service";
export const cartController = {
  async get(req: Request, res: Response) { res.json({ success: true, data: await cartService.get(req.user!.id) }); },
  async add(req: Request, res: Response) { res.status(201).json({ success: true, data: await cartService.add(req.user!.id, req.body) }); },
  async update(req: Request, res: Response) { res.json({ success: true, data: await cartService.update(req.user!.id, routeParam(req, "itemId"), req.body.quantity) }); },
  async remove(req: Request, res: Response) { res.json({ success: true, data: await cartService.remove(req.user!.id, routeParam(req, "itemId")) }); },
  async clear(req: Request, res: Response) { res.json({ success: true, data: await cartService.clear(req.user!.id) }); },
};
