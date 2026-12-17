import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { validate } from "../../middleware/validate";
import { asyncHandler } from "../../utils/async-handler";

const router = Router();
router.get("/", validate(z.object({ placement: z.enum(["HOME_HERO", "HOME_STRIP", "CATEGORY"]).optional() }), "query"), asyncHandler(async (req, res) => {
  const now = new Date();
  const banners = await prisma.banner.findMany({
    where: { isActive: true, ...(req.query.placement ? { placement: req.query.placement as "HOME_HERO" | "HOME_STRIP" | "CATEGORY" } : {}), AND: [{ OR: [{ startsAt: null }, { startsAt: { lte: now } }] }, { OR: [{ endsAt: null }, { endsAt: { gt: now } }] }] },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
  res.json({ success: true, data: banners });
}));
export default router;
