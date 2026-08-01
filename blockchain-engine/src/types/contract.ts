export interface Contract {
  address: string;
  abi: ABI[];
  bytecode?: string;
  deploymentBlock?: number | bigint;
  source?: string;
  verified: boolean;
  compiler?: string;
  version?: string;
}

export interface ABI {
  type: 'function' | 'event' | 'constructor' | 'fallback';
  name?: string;
  inputs?: ABIParameter[];
  outputs?: ABIParameter[];
  stateMutability?: 'pure' | 'view' | 'nonpayable' | 'payable';
  constant?: boolean;
  payable?: boolean;
}

export interface ABIParameter {
  name: string;
  type: string;
  internalType?: string;
  indexed?: boolean;
  components?: ABIParameter[];
}

export interface ContractFunction {
  name: string;
  type: 'function';
  inputs: ABIParameter[];
  outputs?: ABIParameter[];
  stateMutability: 'pure' | 'view' | 'nonpayable' | 'payable';
}

export interface ContractEvent {
  name: string;
  type: 'event';
  inputs: ABIParameter[];
  anonymous?: boolean;
}

export interface ContractDeployment {
  address: string;
  deployerAddress: string;
  deploymentTxHash: string;
  blockNumber: number | bigint;
  constructorParams?: any[];
}

export interface ContractVerification {
  address: string;
  source: string;
  compiler: string;
  version: string;
  constructorArguments?: string;
  libraries?: Record<string, string>;
  optimizationUsed: boolean;
  optimizationRuns?: number;
}
