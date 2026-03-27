// ============================================================================
// Nebim V3 ERP - Redis Client (ioredis)
// ============================================================================

import Redis from 'ioredis';
import { env } from './env';

// ---------------------------------------------------------------------------
// Client
// ---------------------------------------------------------------------------

export const redis = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: 3,
  retryStrategy(times: number): number | null {
    if (times > 10) {
      console.error('❌ Redis: max retry limit reached, giving up');
      return null;
    }
    // Exponential backoff: 200ms, 400ms, 800ms ... capped at 5s
    return Math.min(times * 200, 5000);
  },
  reconnectOnError(err: Error): boolean {
    const targetErrors = ['READONLY', 'ECONNRESET', 'EPIPE'];
    return targetErrors.some((e) => err.message.includes(e));
  },
  lazyConnect: true,
});

// ---------------------------------------------------------------------------
// Event handlers
// ---------------------------------------------------------------------------

redis.on('connect', () => {
  console.log('✅ Redis connected');
});

redis.on('error', (err: Error) => {
  console.error('❌ Redis error:', err.message);
});

redis.on('close', () => {
  console.log('🔌 Redis connection closed');
});

// ---------------------------------------------------------------------------
// Connection helpers
// ---------------------------------------------------------------------------

export async function connectRedis(): Promise<void> {
  try {
    await redis.connect();
  } catch (error) {
    // If already connected, ioredis throws — ignore
    if ((error as Error).message?.includes('already')) return;
    console.error('❌ Redis connection failed:', error);
  }
}

export async function disconnectRedis(): Promise<void> {
  await redis.quit();
  console.log('🔌 Redis disconnected');
}

// ---------------------------------------------------------------------------
// Cache helpers
// ---------------------------------------------------------------------------

/**
 * Get a cached value. Returns parsed JSON or null.
 */
export async function cacheGet<T>(key: string): Promise<T | null> {
  const data = await redis.get(key);
  if (!data) return null;
  try {
    return JSON.parse(data) as T;
  } catch {
    return null;
  }
}

/**
 * Set a cache value with optional TTL (seconds).
 */
export async function cacheSet(
  key: string,
  value: unknown,
  ttlSeconds?: number,
): Promise<void> {
  const serialized = JSON.stringify(value);
  if (ttlSeconds) {
    await redis.setex(key, ttlSeconds, serialized);
  } else {
    await redis.set(key, serialized);
  }
}

/**
 * Delete a cache key (or pattern with wildcard).
 */
export async function cacheDel(pattern: string): Promise<void> {
  if (pattern.includes('*')) {
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } else {
    await redis.del(pattern);
  }
}

/**
 * Increment a counter with optional TTL.
 * Useful for rate limiting.
 */
export async function cacheIncr(
  key: string,
  ttlSeconds?: number,
): Promise<number> {
  const count = await redis.incr(key);
  if (count === 1 && ttlSeconds) {
    await redis.expire(key, ttlSeconds);
  }
  return count;
}
