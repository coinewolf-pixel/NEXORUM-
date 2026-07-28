import { IBlockchainPlugin, TransactionRequest, SimulationResult, NetworkStatus } from './IBlockchainPlugin';

export class SolanaPlugin implements IBlockchainPlugin {
  name = 'Solana';
  chainId = 'solana-mainnet';
  symbol = 'SOL';
  rpcUrls: string[];
  isActive = true;

  constructor(rpcUrls?: string[]) {
    this.rpcUrls = rpcUrls || [
      'https://api.mainnet-beta.solana.com',
      'https://solana-api.projectserum.com',
    ];
  }

  async getBalance(address: string): Promise<string> {
    try {
      const res = await fetch(this.rpcUrls[0], {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'getBalance',
          params: [address],
        }),
      });
      const data = await res.json();
      const lamports = data.result?.value || 0;
      return (lamports / 1e9).toFixed(9);
    } catch {
      return '0';
    }
  }

  async getTransactionCount(address: string): Promise<number> {
    try {
      const res = await fetch(this.rpcUrls[0], {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'getSignaturesForAddress',
          params: [address, { limit: 1 }],
        }),
      });
      const data = await res.json();
      return data.result?.length || 0;
    } catch {
      return 0;
    }
  }

  async simulateTransaction(tx: TransactionRequest): Promise<SimulationResult> {
    return {
      success: true,
      gasUsed: '5000',
      logs: ['Solana transaction simulation (mock)', `From: ${tx.from} → To: ${tx.to}`],
    };
  }

  async getTokenBalance(address: string, tokenAddress: string): Promise<string> {
    try {
      const res = await fetch(this.rpcUrls[0], {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'getTokenAccountsByOwner',
          params: [address, { mint: tokenAddress }, { encoding: 'jsonParsed' }],
        }),
      });
      const data = await res.json();
      const accounts = data.result?.value || [];
      if (accounts.length === 0) return '0';
      const amount = accounts[0].account.data.parsed.info.tokenAmount.uiAmount;
      return amount?.toString() || '0';
    } catch {
      return '0';
    }
  }

  async estimateGas(tx: TransactionRequest): Promise<string> {
    return '5000';
  }

  async getStatus(): Promise<NetworkStatus> {
    const start = Date.now();
    try {
      const res = await fetch(this.rpcUrls[0], {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'getSlot',
        }),
      });
      const data = await res.json();
      return {
        name: this.name,
        chainId: this.chainId,
        rpcUrl: this.rpcUrls[0],
        latency: Date.now() - start,
        blockHeight: data.result || 0,
        isHealthy: true,
      };
    } catch {
      return {
        name: this.name,
        chainId: this.chainId,
        rpcUrl: this.rpcUrls[0],
        latency: Date.now() - start,
        blockHeight: 0,
        isHealthy: false,
      };
    }
  }
}
