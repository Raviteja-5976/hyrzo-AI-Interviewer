import Redis from "ioredis";

// Global cache pattern for Next.js hot reloads in development
const globalForRedis = globalThis as unknown as {
  redisClient: Redis | null;
  useMemoryFallback: boolean;
  memoryCache: Map<string, string>;
};

if (!globalForRedis.memoryCache) {
  globalForRedis.memoryCache = new Map<string, string>();
}
if (globalForRedis.useMemoryFallback === undefined) {
  globalForRedis.useMemoryFallback = false;
}
if (globalForRedis.redisClient === undefined) {
  globalForRedis.redisClient = null;
}

const memoryCache = globalForRedis.memoryCache;

export function getRedisClient(): {
  set: (key: string, value: string, ex?: number) => Promise<void>;
  get: (key: string) => Promise<string | null>;
  del: (key: string) => Promise<void>;
  isFallback: boolean;
} {
  const redisUrl = process.env.REDIS_URL || process.env.KV_URL;

  // If memory fallback is active or Redis URL is not configured, ensure client is closed
  if (!redisUrl || globalForRedis.useMemoryFallback) {
    globalForRedis.useMemoryFallback = true;
    if (globalForRedis.redisClient) {
      try {
        globalForRedis.redisClient.disconnect();
      } catch (e) {}
      globalForRedis.redisClient = null;
    }
  }

  if (!globalForRedis.useMemoryFallback && !globalForRedis.redisClient && redisUrl) {
    try {
      globalForRedis.redisClient = new Redis(redisUrl, {
        maxRetriesPerRequest: 1,
        connectTimeout: 1000, // Faster timeout so it fails immediately
        lazyConnect: true,    // Don't block module load
        enableOfflineQueue: true, // Allow queueing commands during lazy connection
      });

      globalForRedis.redisClient.on("error", (err: any) => {
        console.warn("Redis Connection Error. Falling back to Server In-Memory session caching.", err.message);
        globalForRedis.useMemoryFallback = true;
        if (globalForRedis.redisClient) {
          try {
            globalForRedis.redisClient.disconnect();
          } catch (e) {}
          globalForRedis.redisClient = null;
        }
      });
    } catch (e) {
      console.warn("Failed to initialize Redis. Falling back to Server In-Memory caching.", e);
      globalForRedis.useMemoryFallback = true;
    }
  }

  return {
    set: async (key: string, value: string, ex?: number) => {
      if (globalForRedis.useMemoryFallback || !globalForRedis.redisClient) {
        memoryCache.set(key, value);
        if (ex) {
          // Simulate expiration
          setTimeout(() => {
            memoryCache.delete(key);
          }, ex * 1000);
        }
        return;
      }
      try {
        if (ex) {
          await globalForRedis.redisClient.set(key, value, "EX", ex);
        } else {
          await globalForRedis.redisClient.set(key, value);
        }
      } catch (err) {
        console.warn("Redis SET failure, permanently falling back to memory cache.", err);
        globalForRedis.useMemoryFallback = true;
        if (globalForRedis.redisClient) {
          try { globalForRedis.redisClient.disconnect(); } catch (e) {}
          globalForRedis.redisClient = null;
        }
        memoryCache.set(key, value);
      }
    },
    get: async (key: string) => {
      if (globalForRedis.useMemoryFallback || !globalForRedis.redisClient) {
        return memoryCache.get(key) || null;
      }
      try {
        return await globalForRedis.redisClient.get(key);
      } catch (err) {
        console.warn("Redis GET failure, permanently falling back to memory cache.", err);
        globalForRedis.useMemoryFallback = true;
        if (globalForRedis.redisClient) {
          try { globalForRedis.redisClient.disconnect(); } catch (e) {}
          globalForRedis.redisClient = null;
        }
        return memoryCache.get(key) || null;
      }
    },
    del: async (key: string) => {
      if (globalForRedis.useMemoryFallback || !globalForRedis.redisClient) {
        memoryCache.delete(key);
        return;
      }
      try {
        await globalForRedis.redisClient.del(key);
      } catch (err) {
        console.warn("Redis DEL failure, permanently falling back to memory cache.", err);
        globalForRedis.useMemoryFallback = true;
        if (globalForRedis.redisClient) {
          try { globalForRedis.redisClient.disconnect(); } catch (e) {}
          globalForRedis.redisClient = null;
        }
        memoryCache.delete(key);
      }
    },
    isFallback: globalForRedis.useMemoryFallback,
  };
}


