// Cloudflare Workers API Handler
import { BlockchainManager, ChainId } from './blockchain';
import { Logger } from './infrastructure/Logger';

interface ApiRequest {
  method: string;
  path: string;
  body?: any;
  query?: Record<string, string>;
}

interface ApiResponse {
  status: number;
  headers: Record<string, string>;
  body: any;
}

export class ApiHandler {
  private manager: BlockchainManager;
  private logger: Logger;

  constructor() {
    this.manager = new BlockchainManager();
    this.logger = new Logger('ApiHandler');
  }

  async handle(request: ApiRequest): Promise<ApiResponse> {
    this.logger.info(`${request.method} ${request.path}`);

    try {
      // Health check
      if (request.path === '/health') {
        return {
          status: 200,
          headers: {'Content-Type': 'application/json'},
          body: {status: 'healthy', timestamp: Date.now()}
        };
      }

      // Get all chains
      if (request.path === '/chains' && request.method === 'GET') {
        return {
          status: 200,
          headers: {'Content-Type': 'application/json'},
          body: {chains: this.manager.getAllChains()}
        };
      }

      // Get balance
      if (request.path === '/balance' && request.method === 'POST') {
        const {chainId, address} = request.body || {};
        if (!chainId || !address) {
          return this.error(400, 'Missing chainId or address');
        }

        try {
          const balance = await this.manager.getBalance(chainId as ChainId, address);
          return {
            status: 200,
            headers: {'Content-Type': 'application/json'},
            body: {balance: balance.toString(), address}
          };
        } catch (error) {
          return this.error(400, (error as Error).message);
        }
      }

      // Get gas price
      if (request.path === '/gas-price' && request.method === 'POST') {
        const {chainId} = request.body || {};
        if (!chainId) {
          return this.error(400, 'Missing chainId');
        }

        try {
          const gasPrice = await this.manager.getGasPrice(chainId as ChainId);
          return {
            status: 200,
            headers: {'Content-Type': 'application/json'},
            body: {gasPrice: gasPrice.toString()}
          };
        } catch (error) {
          return this.error(400, (error as Error).message);
        }
      }

      // Get block number
      if (request.path === '/block-number' && request.method === 'POST') {
        const {chainId} = request.body || {};
        if (!chainId) {
          return this.error(400, 'Missing chainId');
        }

        try {
          const blockNumber = await this.manager.getBlockNumber(chainId as ChainId);
          return {
            status: 200,
            headers: {'Content-Type': 'application/json'},
            body: {blockNumber: blockNumber.toString()}
          };
        } catch (error) {
          return this.error(400, (error as Error).message);
        }
      }

      // Call contract
      if (request.path === '/call' && request.method === 'POST') {
        const {chainId, to, data} = request.body || {};
        if (!chainId || !to || !data) {
          return this.error(400, 'Missing chainId, to, or data');
        }

        try {
          const result = await this.manager.call(chainId as ChainId, to, data);
          return {
            status: 200,
            headers: {'Content-Type': 'application/json'},
            body: {result}
          };
        } catch (error) {
          return this.error(400, (error as Error).message);
        }
      }

      return this.error(404, 'Route not found');
    } catch (error) {
      this.logger.error('Unexpected error', error);
      return this.error(500, 'Internal server error');
    }
  }

  private error(status: number, message: string): ApiResponse {
    return {
      status,
      headers: {'Content-Type': 'application/json'},
      body: {error: message, status}
    };
  }
}
