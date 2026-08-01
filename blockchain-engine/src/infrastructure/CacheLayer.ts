// Zero-dependency Cache Layer
export class CacheLayer {
  private cache = new Map<string, {value: any; expires: number}>();
  private namespace: string;

  constructor(namespace: string = 'cache') {
    this.namespace = namespace;
  }

  set<T>(key: string, value: T, ttlSeconds: number = 3600): void {
    const fullKey = `${this.namespace}:${key}`;
    const expires = Date.now() + ttlSeconds * 1000;
    this.cache.set(fullKey, {value, expires});
  }

  get<T>(key: string): T | undefined {
    const fullKey = `${this.namespace}:${key}`;
    const entry = this.cache.get(fullKey);
    if (!entry) return undefined;
    if (entry.expires < Date.now()) {
      this.cache.delete(fullKey);
      return undefined;
    }
    return entry.value as T;
  }

  has(key: string): boolean {
    const fullKey = `${this.namespace}:${key}`;
    const entry = this.cache.get(fullKey);
    if (!entry) return false;
    if (entry.expires < Date.now()) {
      this.cache.delete(fullKey);
      return false;
    }
    return true;
  }

  delete(key: string): void {
    const fullKey = `${this.namespace}:${key}`;
    this.cache.delete(fullKey);
  }

  clear(): void {
    const prefix = `${this.namespace}:`;
    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) {
        this.cache.delete(key);
      }
    }
  }

  getStats() {
    const prefix = `${this.namespace}:`;
    const size = Array.from(this.cache.keys()).filter(k => k.startsWith(prefix)).length;
    return {size, namespace: this.namespace};
  }
}
