import Redis from "ioredis";

let redis: Redis | null = null;
let ready = false;

function getClient(): Redis | null {
  const url = process.env.REDIS_URL;
  if (!url) return null;
  if (!redis) {
    redis = new Redis(url, { lazyConnect: true, maxRetriesPerRequest: 1, enableReadyCheck: true });
    redis.on("ready", () => { ready = true; });
    redis.on("end", () => { ready = false; });
    redis.on("error", () => { ready = false; });
  }
  return redis;
}

async function connect(): Promise<Redis | null> {
  const client = getClient();
  if (!client) return null;
  try {
    if (client.status === "wait") await client.connect();
    return client;
  } catch {
    return null;
  }
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  const client = await connect();
  if (!client) return null;
  try {
    const raw = await client.get(key);
    return raw ? JSON.parse(raw) as T : null;
  } catch { return null; }
}

export async function cacheSet(key: string, value: unknown, ttlSeconds = 60): Promise<void> {
  const client = await connect();
  if (!client) return;
  try { await client.set(key, JSON.stringify(value), "EX", ttlSeconds); } catch { /* cache is best-effort */ }
}

export async function cacheDelete(key: string): Promise<void> {
  const client = await connect();
  if (!client) return;
  try { await client.del(key); } catch { /* cache is best-effort */ }
}

export async function redisHealth(): Promise<"disabled" | "ready" | "unavailable"> {
  if (!process.env.REDIS_URL) return "disabled";
  const client = await connect();
  if (!client) return "unavailable";
  return ready || client.status === "ready" ? "ready" : "unavailable";
}

export async function closeRedis(): Promise<void> {
  if (redis) await redis.quit().catch(() => undefined);
  redis = null;
  ready = false;
}
