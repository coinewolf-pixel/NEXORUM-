import { BlockchainConfig, BlockchainState } from './blockchain';
import { NetworkConfig } from './network';
import { Transaction, TransactionReceipt } from './transaction';

export interface IBlockchainPlugin {
  name: string;
  version: string;
  blockchain: BlockchainConfig;
  
  initialize(): Promise<void>;
  destroy(): Promise<void>;
  
  getState(): Promise<BlockchainState>;
  getNetworks(): NetworkConfig[];
  
  sendTransaction(tx: Transaction): Promise<string>;
  getTransactionStatus(hash: string): Promise<any>;
  getTransactionReceipt(hash: string): Promise<TransactionReceipt | null>;
  
  call(to: string, data: string, from?: string): Promise<string>;
  getBalance(address: string): Promise<bigint>;
  getCode(address: string): Promise<string>;
  getStorageAt(address: string, slot: string): Promise<string>;
  
  estimateGas(tx: Transaction): Promise<bigint>;
  getGasPrice(): Promise<bigint>;
  
  getBlockNumber(): Promise<number | bigint>;
  getBlock(blockTag: string | number | bigint): Promise<any>;
  
  on(event: string, callback: (...args: any[]) => void): void;
  off(event: string, callback: (...args: any[]) => void): void;
}

export interface PluginRegistry {
  [key: string]: IBlockchainPlugin;
}

export interface PluginManifest {
  name: string;
  version: string;
  description: string;
  author: string;
  license: string;
  blockchain: string;
  supported_standards: string[];
  features: string[];
  entry_point: string;
}
