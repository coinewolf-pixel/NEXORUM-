export interface NetworkConfig {
  id: string;
  chainId: number | string;
  name: string;
  symbol: string;
  decimals: number;
  rpcEndpoints: RpcEndpoint[];
  explorerUrl: string;
  enabled: boolean;
  features: NetworkFeature[];
}

export interface RpcEndpoint {
  url: string;
  priority: number;
  enabled: boolean;
  rateLimitPerSecond?: number;
}

export enum NetworkFeature {
  EVM = 'evm',
  ACCOUNT_ABSTRACTION = 'account_abstraction',
  MULTI_SIG = 'multi_sig',
  BRIDGE = 'bridge',
  NFT = 'nft',
  TOKEN_CREATION = 'token_creation',
  SMART_CONTRACTS = 'smart_contracts'
}

export interface NetworkStatus {
  networkId: string;
  isHealthy: boolean;
  latency: number;
  blockHeight: number | bigint;
  lastUpdate: number;
}
