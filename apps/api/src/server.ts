import app from "./app";
import { env } from "./config/env";
import { prisma } from "./lib/prisma";
import { closeRedis } from "./lib/redis";
const server = app.listen(env.PORT, () => console.info(`SuperNova API listening on http://localhost:${env.PORT}`));
async function shutdown(signal: string) {
  console.info(`${signal} received; shutting down gracefully`);
  server.close(async () => { await Promise.all([prisma.$disconnect(), closeRedis()]); process.exit(0); });
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
