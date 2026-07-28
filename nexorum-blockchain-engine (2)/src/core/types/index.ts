export interface IBlockchainPlugin {
  name: string;
  chainId: number | string;
  symbol: string;
  rpcUrls: string[];
  isActive: boolean;

  getBalance(address: string): Promise<string>;
  getTransactionCount(address: string): Promise<number>;
  simulateTransaction(tx: TransactionRequest): Promise<SimulationResult>;
  getTokenBalance(address: string, tokenAddress: string): Promise<string>;
  estimateGas(tx: TransactionRequest): Promise<string>;
}

export interface TransactionRequest {
  from: string;
  to: string;
  value?: string;
  data?: string;
  gasLimit?: string;
}

export interface SimulationResult {
  success: boolean;
  gasUsed: string;
  logs: string[];
  error?: string;
}

export interface NetworkStatus {
  name: string;
  chainId: number | string;
  rpcUrl: string;
  latency: number;
  blockHeight: number;
  isHealthy: boolean;
}

export interface PortfolioData {
  address: string;
  networks: {
    network: string;
    nativeBalance: string;
    tokens: TokenInfo[];
    nfts: NFTInfo[];
  }[];
  totalValueUsd: string;
}

export interface TokenInfo {
  symbol: string;
  name: string;
  balance: string;
  decimals: number;
  priceUsd?: string;
}

export interface NFTInfo {
  contractAddress: string;
  tokenId: string;
  name: string;
  imageUrl?: string;
}

export interface TokenLaunchParams {
  name: string;
  symbol: string;
  totalSupply: string;
  decimals: number;
  network: string;
  owner: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}
