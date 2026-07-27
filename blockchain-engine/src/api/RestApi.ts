import { BlockchainManager } from '@core/BlockchainManager';
import { Logger } from '@infrastructure/Logger';

export interface ApiRequest {
  method: string;
  path: string;
  headers?: Record<string, string>;
  body?: any;
  query?: Record<string, string>;
}

export interface ApiResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: any;
}

export class RestApi {
  private manager: BlockchainManager;
  private logger: Logger;
  private routes: Map<string, Function> = new Map();

  constructor(manager: BlockchainManager) {
    this.manager = manager;
    this.logger = new Logger('RestApi');
    this.registerRoutes();
  }

  private registerRoutes(): void {
    this.routes.set('GET /health', this.handleHealth.bind(this));
    this.routes.set('GET /blockchains', this.handleGetBlockchains.bind(this));
    this.routes.set('GET /networks', this.handleGetNetworks.bind(this));
    this.routes.set('POST /balance', this.handleGetBalance.bind(this));
    this.routes.set('POST /transaction/send', this.handleSendTransaction.bind(this));
    this.routes.set('GET /transaction/:hash', this.handleGetTransaction.bind(this));
  }

  async handle(request: ApiRequest): Promise<ApiResponse> {
    try {
      const route = this.findRoute(request.method, request.path);
      if (!route) {
        return this.errorResponse(404, { error: 'Route not found' });
      }

      const response = await route(request);
      return response;
    } catch (error) {
      this.logger.error('API error', error);
      return this.errorResponse(500, { error: 'Internal server error' });
    }
  }

  private findRoute(method: string, path: string): Function | null {
    const key = `${method} ${path}`;
    return this.routes.get(key) || null;
  }

  private async handleHealth(): Promise<ApiResponse> {
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: { status: 'healthy', timestamp: Date.now() }
    };
  }

  private async handleGetBlockchains(): Promise<ApiResponse> {
    const blockchains = this.manager.getRegisteredPlugins();
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: { blockchains }
    };
  }

  private async handleGetNetworks(): Promise<ApiResponse> {
    const networks = this.manager.getNetworkManager().getAllNetworks();
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: { networks }
    };
  }

  private async handleGetBalance(request: ApiRequest): Promise<ApiResponse> {
    try {
      const { chainId, address } = request.body;
      const plugin = this.manager.getPlugin(chainId);
      const balance = await plugin.getBalance(address);

      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: { balance: balance.toString() }
      };
    } catch (error) {
      return this.errorResponse(400, { error: (error as Error).message });
    }
  }

  private async handleSendTransaction(request: ApiRequest): Promise<ApiResponse> {
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: { hash: '' }
    };
  }

  private async handleGetTransaction(request: ApiRequest): Promise<ApiResponse> {
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: { transaction: null }
    };
  }

  private errorResponse(statusCode: number, body: any): ApiResponse {
    return {
      statusCode,
      headers: { 'Content-Type': 'application/json' },
      body
    };
  }
}
