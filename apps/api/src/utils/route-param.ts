import type { Request } from "express";
import { badRequest } from "./errors";

/**
 * Validates Express 5 route parameters before they are passed to services
 * or Prisma queries. Malformed/missing params produce a controlled 400 response.
 */
export function routeParam(req: Request, name: string): string {
  const value = req.params[name];
  if (typeof value !== "string" || value.length === 0) {
    throw badRequest(`Missing or invalid route parameter: ${name}`);
  }
  return value;
}
