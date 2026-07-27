export enum ErrorCode {
  NETWORK_ERROR = 'NETWORK_ERROR',
  RPC_ERROR = 'RPC_ERROR',
  INVALID_ADDRESS = 'INVALID_ADDRESS',
  INVALID_SIGNATURE = 'INVALID_SIGNATURE',
  INSUFFICIENT_BALANCE = 'INSUFFICIENT_BALANCE',
  INVALID_TRANSACTION = 'INVALID_TRANSACTION',
  TRANSACTION_FAILED = 'TRANSACTION_FAILED',
  GAS_ESTIMATION_FAILED = 'GAS_ESTIMATION_FAILED',
  CONTRACT_ERROR = 'CONTRACT_ERROR',
  PLUGIN_NOT_FOUND = 'PLUGIN_NOT_FOUND',
  PLUGIN_ERROR = 'PLUGIN_ERROR',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  TIMEOUT = 'TIMEOUT',
  UNAUTHORIZED = 'UNAUTHORIZED',
  INVALID_PARAMS = 'INVALID_PARAMS',
  NOT_IMPLEMENTED = 'NOT_IMPLEMENTED',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR'
}

export class BlockchainError extends Error {
  code: ErrorCode;
  details?: any;
  
  constructor(message: string, code: ErrorCode, details?: any) {
    super(message);
    this.name = 'BlockchainError';
    this.code = code;
    this.details = details;
  }
}

export class NetworkError extends BlockchainError {
  constructor(message: string, details?: any) {
    super(message, ErrorCode.NETWORK_ERROR, details);
    this.name = 'NetworkError';
  }
}

export class RpcError extends BlockchainError {
  constructor(message: string, details?: any) {
    super(message, ErrorCode.RPC_ERROR, details);
    this.name = 'RpcError';
  }
}

export class InvalidAddressError extends BlockchainError {
  constructor(address: string) {
    super(`Invalid address: ${address}`, ErrorCode.INVALID_ADDRESS);
    this.name = 'InvalidAddressError';
  }
}

export class InsufficientBalanceError extends BlockchainError {
  constructor(required: bigint, available: bigint) {
    super(
      `Insufficient balance. Required: ${required}, Available: ${available}`,
      ErrorCode.INSUFFICIENT_BALANCE,
      { required, available }
    );
    this.name = 'InsufficientBalanceError';
  }
}

export class TransactionFailedError extends BlockchainError {
  constructor(hash: string, reason?: string) {
    super(
      `Transaction failed: ${hash}${reason ? ` - ${reason}` : ''}`,
      ErrorCode.TRANSACTION_FAILED
    );
    this.name = 'TransactionFailedError';
  }
}

export class PluginError extends BlockchainError {
  constructor(message: string, details?: any) {
    super(message, ErrorCode.PLUGIN_ERROR, details);
    this.name = 'PluginError';
  }
}

export class RateLimitError extends BlockchainError {
  constructor(message: string = 'Rate limit exceeded') {
    super(message, ErrorCode.RATE_LIMIT_EXCEEDED);
    this.name = 'RateLimitError';
  }
}
