export enum BlockchainType {
  ETHEREUM = 'ethereum',
  BSC = 'bsc',
  POLYGON = 'polygon',
  ARBITRUM = 'arbitrum',
  BASE = 'base',
  SOLANA = 'solana',
  TON = 'ton'
}

export interface BlockchainConfig {
  type: BlockchainType;
  chainId: number | string;
  name: string;
  nativeToken: string;
  rpcEndpoints: string[];
  explorerUrl: string;
  enabled: boolean;
}

export interface BlockchainState {
  chainId: number | string;
  blockNumber: number | bigint;
  blockHash: string;
  timestamp: number;
  gasPrice?: bigint;
}
