export interface RpcRequest {
  jsonrpc: '2.0';
  method: string;
  params: any[];
  id: string | number;
}

export interface RpcResponse<T = any> {
  jsonrpc: '2.0';
  result?: T;
  error?: RpcError;
  id: string | number;
}

export interface RpcError {
  code: number;
  message: string;
  data?: any;
}

export enum RpcErrorCode {
  PARSE_ERROR = -32700,
  INVALID_REQUEST = -32600,
  METHOD_NOT_FOUND = -32601,
  INVALID_PARAMS = -32602,
  INTERNAL_ERROR = -32603,
  SERVER_ERROR_START = -32099,
  SERVER_ERROR_END = -32000
}

export interface RpcProvider {
  url: string;
  priority: number;
  enabled: boolean;
  rateLimit?: number;
  timeout?: number;
  
  send<T = any>(request: RpcRequest): Promise<RpcResponse<T>>;
  batch<T = any>(requests: RpcRequest[]): Promise<RpcResponse<T>[]>;
  isHealthy(): Promise<boolean>;
  getLatency(): Promise<number>;
}
