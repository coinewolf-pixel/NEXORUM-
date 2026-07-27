// Zero-dependency JSON-RPC Client
import { Logger } from '../infrastructure/Logger';
import { CacheLayer } from '../infrastructure/CacheLayer';

export interface JsonRpcRequest {
  jsonrpc: '2.0';
  method: string;
  params: any[];
  id: string | number;
}

export interface JsonRpcResponse<T = any> {
  jsonrpc: '2.0';
  result?: T;
  error?: {code: number; message: string};
  id: string | number;
}

export class RpcClient {
  private logger: Logger;
  private cache: CacheLayer;
  private url: string;
  private timeout: number = 30000;

  constructor(url: string, namespace: string = 'rpc') {
    this.url = url;
    this.logger = new Logger(`RpcClient[${url}]`);
    this.cache = new CacheLayer(namespace);
  }

  async call<T = any>(
    method: string,
    params: any[] = [],
    cacheTtl: number = 0
  ): Promise<T> {
    const cacheKey = `${method}:${JSON.stringify(params)}`;
    
    if (cacheTtl > 0) {
      const cached = this.cache.get<T>(cacheKey);
      if (cached !== undefined) return cached;
    }

    const request: JsonRpcRequest = {
      jsonrpc: '2.0',
      method,
      params,
      id: Date.now()
    };

    try {
      const response = await this.sendRequest<T>(request);
      
      if (response.error) {
        throw new Error(`RPC Error: ${response.error.message}`);
      }

      if (response.result !== undefined) {
        if (cacheTtl > 0) {
          this.cache.set(cacheKey, response.result, cacheTtl);
        }
        return response.result;
      }

      throw new Error('No result in RPC response');
    } catch (error) {
      this.logger.error(`RPC call failed: ${method}`, error);
      throw error;
    }
  }

  private async sendRequest<T>(request: JsonRpcRequest): Promise<JsonRpcResponse<T>> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(this.url, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(request),
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return await response.json();
    } finally {
      clearTimeout(timeoutId);
    }
  }

  async batch<T = any>(requests: Array<{method: string; params?: any[]}>): Promise<T[]> {
    const rpcRequests = requests.map((req, i) => ({
      jsonrpc: '2.0' as const,
      method: req.method,
      params: req.params || [],
      id: i
    }));

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(this.url, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(rpcRequests),
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const responses: JsonRpcResponse<T>[] = await response.json();
      return responses
        .filter(r => r.result !== undefined)
        .map(r => r.result!);
    } finally {
      clearTimeout(timeoutId);
    }
  }
}
