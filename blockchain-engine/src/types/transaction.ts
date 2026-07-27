export interface Transaction {
  hash: string;
  from: string;
  to: string | null;
  value: bigint;
  data?: string;
  gasLimit: bigint;
  gasPrice?: bigint;
  maxFeePerGas?: bigint;
  maxPriorityFeePerGas?: bigint;
  nonce: number;
  chainId: number | string;
  signature?: string;
  blockNumber?: number | bigint;
  blockHash?: string;
  transactionIndex?: number;
  status?: TransactionStatus;
  confirmations?: number;
}

export enum TransactionStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  FAILED = 'failed',
  DROPPED = 'dropped'
}

export interface TransactionRequest {
  from: string;
  to: string | null;
  value?: bigint;
  data?: string;
  gasLimit?: bigint;
  gasPrice?: bigint;
  maxFeePerGas?: bigint;
  maxPriorityFeePerGas?: bigint;
  nonce?: number;
  chainId?: number | string;
}

export interface TransactionReceipt {
  transactionHash: string;
  blockNumber: number | bigint;
  blockHash: string;
  from: string;
  to: string | null;
  contractAddress?: string;
  gasUsed: bigint;
  cumulativeGasUsed: bigint;
  status: 1 | 0;
  logs: TransactionLog[];
}

export interface TransactionLog {
  address: string;
  topics: string[];
  data: string;
  blockNumber: number | bigint;
  transactionHash: string;
  logIndex: number;
}

export interface GasEstimate {
  gasLimit: bigint;
  gasPrice?: bigint;
  maxFeePerGas?: bigint;
  maxPriorityFeePerGas?: bigint;
  estimatedCost: bigint;
}
