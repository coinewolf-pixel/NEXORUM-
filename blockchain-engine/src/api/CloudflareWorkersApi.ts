import { BlockchainManager } from '@core/BlockchainManager';
import { Logger } from '@infrastructure/Logger';

export interface CloudflareRequest {
  method: string;
  url: string;
  headers: Headers;
  body?: string;
}

export interface CloudflareResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

export class CloudflareWorkersApi {
  private manager: BlockchainManager;
  private logger: Logger;

  constructor(manager: BlockchainManager) {
    this.manager = manager;
    this.logger = new Logger('CloudflareWorkersApi');
  }

  async handle(request: CloudflareRequest, env: any, ctx: any): Promise<Response> {
    try {
      const url = new URL(request.url);
      const path = url.pathname;
      const method = request.method;

      let body = null;
      if (request.body) {
        try {
          body = JSON.parse(request.body);
        } catch {
          body = request.body;
        }
      }

      const response = await this.route(method, path, body, url.searchParams);
      return new Response(JSON.stringify(response.body), {
        status: response.statusCode,
        headers: response.headers
      });
    } catch (error) {
      this.logger.error('Cloudflare API error', error);
      return new Response(
        JSON.stringify({ error: 'Internal server error' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }
  }

  private async route(
    method: string,
    path: string,
    body: any,
    query: URLSearchParams
  ): Promise<{ statusCode: number; headers: Record<string, string>; body: any }> {
    const headers = { 'Content-Type': 'application/json' };

    if (method === 'GET' && path === '/health') {
      return {
        statusCode: 200,
        headers,
        body: { status: 'healthy', timestamp: Date.now() }
      };
    }

    if (method === 'GET' && path === '/api/blockchains') {
      const blockchains = this.manager.getRegisteredPlugins();
      return {
        statusCode: 200,
        headers,
        body: { blockchains }
      };
    }

    if (method === 'GET' && path === '/api/networks') {
      const networks = this.manager.getNetworkManager().getAllNetworks();
      return {
        statusCode: 200,
        headers,
        body: { networks }
      };
    }

    if (method === 'POST' && path === '/api/balance') {
      try {
        const { chainId, address } = body;
        const plugin = this.manager.getPlugin(chainId);
        const balance = await plugin.getBalance(address);
        return {
          statusCode: 200,
          headers,
          body: { balance: balance.toString(), address }
        };
      } catch (error) {
        return {
          statusCode: 400,
          headers,
          body: { error: (error as Error).message }
        };
      }
    }

    return {
      statusCode: 404,
      headers,
      body: { error: 'Route not found' }
    };
  }
}
