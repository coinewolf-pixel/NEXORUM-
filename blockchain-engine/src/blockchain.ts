// Multi-chain abstraction
import { RpcClient } from './rpc-client';
import { Logger } from '../infrastructure/Logger';
import { CacheLayer } from '../infrastructure/CacheLayer';
import { isValidAddress } from './crypto';

export enum ChainId {
  ETHEREUM = '1',
  BSC = '56',
  POLYGON = '137',
  ARBITRUM = '42161',
  BASE = '8453',
  SOLANA = 'solana-mainnet',
  TON = 'ton-mainnet'
}

export interface ChainConfig {
  id: ChainId;
  name: string;
  rpcUrl: string;
  explorerUrl: string;
  nativeToken: string;
  decimals: number;
}

export const CHAINS: Record<ChainId, ChainConfig> = {
  [ChainId.ETHEREUM]: {
    id: ChainId.ETHEREUM,
    name: 'Ethereum',
    rpcUrl: 'https://eth.public.bloxroute.com',
    explorerUrl: 'https://etherscan.io',
    nativeToken: 'ETH',
    decimals: 18
  },
  [ChainId.BSC]: {
    id: ChainId.BSC,
    name: 'BNB Smart Chain',
    rpcUrl: 'https://bsc-dataseed1.binance.org:443',
    explorerUrl: 'https://bscscan.com',
    nativeToken: 'BNB',
    decimals: 18
  },
  [ChainId.POLYGON]: {
    id: ChainId.POLYGON,
    name: 'Polygon',
    rpcUrl: 'https://polygon-rpc.com',
    explorerUrl: 'https://polygonscan.com',
    nativeToken: 'MATIC',
    decimals: 18
  },
  [ChainId.ARBITRUM]: {
    id: ChainId.ARBITRUM,
    name: 'Arbitrum One',
    rpcUrl: 'https://arb1.arbitrum.io/rpc',
    explorerUrl: 'https://arbiscan.io',
    nativeToken: 'ETH',
    decimals: 18
  },
  [ChainId.BASE]: {
    id: ChainId.BASE,
    name: 'Base',
    rpcUrl: 'https://mainnet.base.org',
    explorerUrl: 'https://basescan.org',
    nativeToken: 'ETH',
    decimals: 18
  },
  [ChainId.SOLANA]: {
    id: ChainId.SOLANA,
    name: 'Solana',
    rpcUrl: 'https://api.mainnet-beta.solana.com',
    explorerUrl: 'https://solscan.io',
    nativeToken: 'SOL',
    decimals: 9
  },
  [ChainId.TON]: {
    id: ChainId.TON,
    name: 'TON',
    rpcUrl: 'https://toncenter.com/api/v2/jsonRPC',
    explorerUrl: 'https://tonscan.org',
    nativeToken: 'TON',
    decimals: 9
  }
};

export class BlockchainManager {
  private logger: Logger;
  private cache: CacheLayer;
  private rpcClients = new Map<ChainId, RpcClient>();

  constructor() {
    this.logger = new Logger('BlockchainManager');
    this.cache = new CacheLayer('blockchain');
    this.initializeRpcClients();
  }

  private initializeRpcClients() {
    for (const [chainId, config] of Object.entries(CHAINS)) {
      this.rpcClients.set(
        chainId as ChainId,
        new RpcClient(config.rpcUrl)
      );
    }
  }

  async getBalance(chainId: ChainId, address: string): Promise<bigint> {
    if (!isValidAddress(address)) {
      throw new Error(`Invalid address: ${address}`);
    }

    const chain = CHAINS[chainId];
    if (!chain) throw new Error(`Unknown chain: ${chainId}`);

    const cacheKey = `balance:${chainId}:${address}`;
    const cached = this.cache.get<string>(cacheKey);
    if (cached) return BigInt(cached);

    const rpc = this.rpcClients.get(chainId);
    if (!rpc) throw new Error(`No RPC client for chain: ${chainId}`);

    try {
      const balance = await rpc.call<string>(
        'eth_getBalance',
        [address, 'latest'],
        30 // Cache for 30 seconds
      );
      
      this.cache.set(cacheKey, balance, 30);
      return BigInt(balance);
    } catch (error) {
      this.logger.error(`Failed to get balance for ${address} on ${chainId}`, error);
      throw error;
    }
  }

  async getGasPrice(chainId: ChainId): Promise<bigint> {
    const chain = CHAINS[chainId];
    if (!chain) throw new Error(`Unknown chain: ${chainId}`);

    const cacheKey = `gasPrice:${chainId}`;
    const cached = this.cache.get<string>(cacheKey);
    if (cached) return BigInt(cached);

    const rpc = this.rpcClients.get(chainId);
    if (!rpc) throw new Error(`No RPC client for chain: ${chainId}`);

    try {
      const gasPrice = await rpc.call<string>(
        'eth_gasPrice',
        [],
        15 // Cache for 15 seconds
      );
      
      this.cache.set(cacheKey, gasPrice, 15);
      return BigInt(gasPrice);
    } catch (error) {
      this.logger.error(`Failed to get gas price for ${chainId}`, error);
      throw error;
    }
  }

  async estimateGas(chainId: ChainId, tx: any): Promise<bigint> {
    const rpc = this.rpcClients.get(chainId);
    if (!rpc) throw new Error(`No RPC client for chain: ${chainId}`);

    try {
      const estimate = await rpc.call<string>('eth_estimateGas', [tx]);
      return BigInt(estimate);
    } catch (error) {
      this.logger.error(`Failed to estimate gas`, error);
      throw error;
    }
  }

  async getBlockNumber(chainId: ChainId): Promise<bigint> {
    const rpc = this.rpcClients.get(chainId);
    if (!rpc) throw new Error(`No RPC client for chain: ${chainId}`);

    try {
      const blockNumber = await rpc.call<string>('eth_blockNumber', []);
      return BigInt(blockNumber);
    } catch (error) {
      this.logger.error(`Failed to get block number`, error);
      throw error;
    }
  }

  async call(chainId: ChainId, to: string, data: string): Promise<string> {
    if (!isValidAddress(to)) {
      throw new Error(`Invalid address: ${to}`);
    }

    const rpc = this.rpcClients.get(chainId);
    if (!rpc) throw new Error(`No RPC client for chain: ${chainId}`);

    try {
      return await rpc.call<string>('eth_call', [{to, data}, 'latest'], 60);
    } catch (error) {
      this.logger.error(`Failed to call contract`, error);
      throw error;
    }
  }

  getChainConfig(chainId: ChainId): ChainConfig {
    const config = CHAINS[chainId];
    if (!config) throw new Error(`Unknown chain: ${chainId}`);
    return config;
  }

  getAllChains(): ChainConfig[] {
    return Object.values(CHAINS);
  }
}
