import { BlockchainManager } from './src/core/BlockchainManager';
import { CloudflareWorkersApi } from './src/api/CloudflareWorkersApi';

let manager: BlockchainManager;
let api: CloudflareWorkersApi;

export default {
  async fetch(request: Request, env: any, ctx: any): Promise<Response> {
    if (!manager) {
      manager = new BlockchainManager();
      await manager.initialize();
      api = new CloudflareWorkersApi(manager);
    }

    return api.handle(
      {
        method: request.method,
        url: request.url,
        headers: request.headers,
        body: request.body ? await request.text() : undefined
      },
      env,
      ctx
    );
  }
};
