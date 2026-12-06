/**
 * Lightweight TTL in-memory cache for high-read endpoints (taxonomy, leaderboard, analytics).
 * Can be swapped cleanly for Redis in multi-instance deployments.
 */
class MemoryCache {
  constructor() {
    this.store = new Map();
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  set(key, value, ttlMs = 30000) {
    this.store.set(key, { value, expiresAt: Date.now() + ttlMs });
  }

  del(key) {
    this.store.delete(key);
  }

  clearPrefix(prefix) {
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) this.store.delete(key);
    }
  }
}

export const cache = new MemoryCache();
