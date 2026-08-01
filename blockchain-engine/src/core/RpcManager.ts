import { RpcEndpoint, RpcProvider, RpcRequest, RpcResponse } from '@types/rpc';
import { Logger } from '@infrastructure/Logger';
import { CacheLayer } from '@infrastructure/CacheLayer';
import { RpcError, ErrorCode } from '@types/errors';

export class RpcManager {
  private endpoints: Map<string, RpcProvider[]> = new Map();
  private logger: Logger;
  private cache: CacheLayer;
  private healthCheckInterval: number = 30000;
  private lastHealthCheck: Map<string, number> = new Map();

  constructor() {
    this.logger = new Logger('RpcManager');
    this.cache = new CacheLayer('rpc');
  }

  async initialize(): Promise<void> {
    this.logger.info('Initializing RpcManager');
    this.startHealthChecks();
  }

  private startHealthChecks(): void {
    setInterval(() => this.performHealthChecks(), this.healthCheckInterval);
  }

  private async performHealthChecks(): Promise<void> {
    for (const [network, providers] of this.endpoints) {
      for (const provider of providers) {
        try {
          const isHealthy = await provider.isHealthy();
          if (!isHealthy && provider.enabled) {
            this.logger.warn(`RPC endpoint unhealthy: ${provider.url}`);
            provider.enabled = false;
          } else if (isHealthy && !provider.enabled) {
            provider.enabled = true;
            this.logger.info(`RPC endpoint recovered: ${provider.url}`);
          }
        } catch (error) {
          this.logger.error(`Health check failed for ${provider.url}`, error);
          provider.enabled = false;
        }
      }
    }
  }

  registerEndpoints(networkId: string, endpoints: RpcEndpoint[]): void {
    const providers = endpoints
      .filter(e => e.enabled)
      .sort((a, b) => b.priority - a.priority)
      .map(e => new RpcProvider(e));

    this.endpoints.set(networkId, providers);
    this.logger.info(`Registered ${providers.length} endpoints for ${networkId}`);
  }

  getEndpoints(networkId: string): RpcProvider[] {
    const endpoints = this.endpoints.get(networkId);
    if (!endpoints || endpoints.length === 0) {
      throw new RpcError(
        `No RPC endpoints available for ${networkId}`,
        { networkId }
      );
    }
    return endpoints.filter(e => e.enabled);
  }

  async send<T = any>(
    networkId: string,
    method: string,
    params: any[] = []
  ): Promise<T> {
    const providers = this.getEndpoints(networkId);
    const cacheKey = `${networkId}:${method}:${JSON.stringify(params)}`;

    const cached = await this.cache.get<T>(cacheKey);
    if (cached) return cached;

    let lastError: Error | null = null;

    for (const provider of providers) {
      try {
        const request: RpcRequest = {
          jsonrpc: '2.0',
          method,
          params,
          id: `${Date.now()}-${Math.random()}`
        };

        const response = await provider.send<T>(request);
        
        if (response.error) {
          throw new RpcError(response.error.message, response.error);
        }

        if (response.result) {
          await this.cache.set(cacheKey, response.result, 300);
          return response.result;
        }
      } catch (error) {
        lastError = error as Error;
        this.logger.warn(`RPC call failed on ${provider.url}:`, error);
        continue;
      }
    }

    throw lastError || new RpcError(
      `All RPC endpoints failed for ${networkId}`,
      { networkId, method }
    );
  }

  async batch<T = any>(
    networkId: string,
    requests: Array<{ method: string; params?: any[] }>
  ): Promise<T[]> {
    const providers = this.getEndpoints(networkId);
    const rpcRequests = requests.map((req, i) => ({
      jsonrpc: '2.0' as const,
      method: req.method,
      params: req.params || [],
      id: i
    }));

    for (const provider of providers) {
      try {
        const responses = await provider.batch<T>(rpcRequests);
        return responses.map(r => r.result).filter(Boolean) as T[];
      } catch (error) {
        this.logger.warn(`Batch RPC call failed on ${provider.url}:`, error);
        continue;
      }
    }

    throw new RpcError(`All RPC endpoints failed for batch call`, { networkId });
  }

  async destroy(): Promise<void> {
    this.endpoints.clear();
    this.logger.info('RpcManager destroyed');
  }
}

class RpcProvider implements RpcProvider {
  url: string;
  priority: number;
  enabled: boolean;
  rateLimit?: number;
  timeout: number = 30000;
  private requestCount: number = 0;
  private lastReset: number = Date.now();

  constructor(config: RpcEndpoint) {
    this.url = config.url;
    this.priority = config.priority;
    this.enabled = config.enabled;
    this.rateLimit = config.rateLimitPerSecond;
  }

  async send<T = any>(request: RpcRequest): Promise<RpcResponse<T>> {
    this.checkRateLimit();

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(this.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      throw new RpcError(`Failed to send RPC request to ${this.url}`, { error });
    }
  }

  async batch<T = any>(requests: RpcRequest[]): Promise<RpcResponse<T>[]> {
    this.checkRateLimit();

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(this.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requests),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      throw new RpcError(`Failed to send batch RPC request to ${this.url}`, { error });
    }
  }

  async isHealthy(): Promise<boolean> {
    try {
      const response = await this.send({
        jsonrpc: '2.0',
        method: 'eth_chainId',
        params: [],
        id: 'health-check'
      });
      return !response.error;
    } catch {
      return false;
    }
  }

  async getLatency(): Promise<number> {
    const start = Date.now();
    try {
      await this.send({
        jsonrpc: '2.0',
        method: 'eth_chainId',
        params: [],
        id: 'latency-check'
      });
      return Date.now() - start;
    } catch {
      return Infinity;
    }
  }

  private checkRateLimit(): void {
    if (!this.rateLimit) return;

    const now = Date.now();
    if (now - this.lastReset >= 1000) {
      this.requestCount = 0;
      this.lastReset = now;
    }

    if (this.requestCount >= this.rateLimit) {
      throw new RpcError('Rate limit exceeded');
    }

    this.requestCount++;
  }
}
