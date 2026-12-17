import type { Request, Response, NextFunction } from "express";
import type { ZodTypeAny } from "zod";
import { badRequest } from "../utils/errors";

export function validate(schema: ZodTypeAny, source: "body" | "query" | "params" = "body") {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) return next(badRequest(result.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ")));
    if (source === "query") {
      // Express 5 exposes req.query through a getter. Shadow it with the validated
      // object instead of assigning to the getter and throwing at runtime.
      Object.defineProperty(req, "query", { configurable: true, enumerable: true, writable: true, value: result.data });
    } else {
      (req as unknown as Record<string, unknown>)[source] = result.data;
    }
    next();
  };
}
