import { NEXORUMEngine } from '../core/managers/BlockchainManager';
import { ApiResponse, TransactionRequest, TokenLaunchParams } from '../core/types/index';

export async function handleApiRequest(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;

  const headers = new Headers({
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204, headers });
  }

  try {
    // Health Check
    if (path === '/api/v1/health' && method === 'GET') {
      const plugins = NEXORUMEngine.pluginLoader.getActivePlugins().map((p) => ({
        name: p.name,
        chainId: p.chainId,
        symbol: p.symbol,
        active: p.isActive,
      }));
      return jsonResponse({
        success: true,
        data: {
          status: 'healthy',
          engine: 'NEXORUM Blockchain Engine v1.0',
          plugins,
          uptime: process.hrtime ? process.hrtime()[0] : 0,
        },
        timestamp: new Date().toISOString(),
      }, headers);
    }

    // Networks list
    if (path === '/api/v1/networks' && method === 'GET') {
      const plugins = NEXORUMEngine.pluginLoader.getAllPlugins().map((p) => ({
        name: p.name,
        chainId: p.chainId,
        symbol: p.symbol,
        rpcUrls: p.rpcUrls,
        active: p.isActive,
      }));
      return jsonResponse({ success: true, data: plugins, timestamp: new Date().toISOString() }, headers);
    }

    // RPC Status / Benchmark
    if (path === '/api/v1/rpc/status' && method === 'GET') {
      const statuses = await NEXORUMEngine.getNetworkStatuses();
      return jsonResponse({ success: true, data: statuses, timestamp: new Date().toISOString() }, headers);
    }

    // Transaction Simulation (Dry-run)
    if (path === '/api/v1/transactions/simulate' && method === 'POST') {
      const body = await request.json() as { network: string; tx: TransactionRequest };
      const plugin = NEXORUMEngine.pluginLoader.getPlugin(body.network);
      if (!plugin) {
        return jsonResponse({ success: false, error: 'Network not found', timestamp: new Date().toISOString() }, headers, 404);
      }
      const result = await plugin.simulateTransaction(body.tx);
      return jsonResponse({ success: true, data: result, timestamp: new Date().toISOString() }, headers);
    }

    // Token Launchpad
    if (path === '/api/v1/tokens/create' && method === 'POST') {
      const params = await request.json() as TokenLaunchParams;
      const result = await NEXORUMEngine.createToken(params);
      return jsonResponse(result, headers);
    }

    // Portfolio Aggregator
    if (path.startsWith('/api/v1/portfolio/') && method === 'GET') {
      const address = path.split('/').pop();
      if (!address) {
        return jsonResponse({ success: false, error: 'Address required', timestamp: new Date().toISOString() }, headers, 400);
      }
      const result = await NEXORUMEngine.getPortfolio(address);
      return jsonResponse(result, headers);
    }

    // DB Schema DDL
    if (path === '/api/v1/db/schema' && method === 'GET') {
      // In a real implementation, this would read the schema.sql file
      const ddl = `CREATE TABLE networks (...); -- See schema.sql file`;
      return jsonResponse({ success: true, data: { ddl }, timestamp: new Date().toISOString() }, headers);
    }

    // 404 Fallback
    return jsonResponse({ success: false, error: 'Not found', timestamp: new Date().toISOString() }, headers, 404);
  } catch (err: any) {
    return jsonResponse({ success: false, error: err.message || 'Internal error', timestamp: new Date().toISOString() }, headers, 500);
  }
}

function jsonResponse(body: ApiResponse, headers: Headers, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers });
}
