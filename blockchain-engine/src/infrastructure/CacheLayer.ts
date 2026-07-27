interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export class CacheLayer {
  private cache: Map<string, CacheEntry<any>> = new Map();
  private namespace: string;
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor(namespace: string = 'cache') {
    this.namespace = namespace;
    this.startCleanup();
  }

  private startCleanup(): void {
    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      for (const [key, entry] of this.cache.entries()) {
        if (entry.expiresAt < now) {
          this.cache.delete(key);
        }
      }
    }, 60000);
  }

  async set<T>(key: string, value: T, ttlSeconds: number = 3600): Promise<void> {
    const fullKey = `${this.namespace}:${key}`;
    const expiresAt = Date.now() + ttlSeconds * 1000;
    this.cache.set(fullKey, { value, expiresAt });
  }

  async get<T>(key: string): Promise<T | undefined> {
    const fullKey = `${this.namespace}:${key}`;
    const entry = this.cache.get(fullKey);

    if (!entry) return undefined;

    if (entry.expiresAt < Date.now()) {
      this.cache.delete(fullKey);
      return undefined;
    }

    return entry.value as T;
  }

  async has(key: string): Promise<boolean> {
    const fullKey = `${this.namespace}:${key}`;
    const entry = this.cache.get(fullKey);
    
    if (!entry) return false;
    if (entry.expiresAt < Date.now()) {
      this.cache.delete(fullKey);
      return false;
    }
    return true;
  }

  async delete(key: string): Promise<void> {
    const fullKey = `${this.namespace}:${key}`;
    this.cache.delete(fullKey);
  }

  async clear(): Promise<void> {
    const prefix = `${this.namespace}:`;
    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) {
        this.cache.delete(key);
      }
    }
  }

  getStats(): { size: number; namespace: string } {
    const prefix = `${this.namespace}:`;
    const size = Array.from(this.cache.keys()).filter(k => k.startsWith(prefix)).length;
    return { size, namespace: this.namespace };
  }

  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
    this.cache.clear();
  }
}
