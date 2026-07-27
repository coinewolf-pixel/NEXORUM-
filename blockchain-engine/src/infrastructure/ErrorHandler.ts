import { BlockchainError, ErrorCode } from '@types/errors';
import { Logger } from './Logger';

export class ErrorHandler {
  private logger: Logger;
  private errorCallbacks: Map<ErrorCode, Function[]> = new Map();
  private errorCounts: Map<ErrorCode, number> = new Map();

  constructor() {
    this.logger = new Logger('ErrorHandler');
  }

  handle(error: BlockchainError | Error): void {
    if (error instanceof BlockchainError) {
      const count = (this.errorCounts.get(error.code) || 0) + 1;
      this.errorCounts.set(error.code, count);

      const callbacks = this.errorCallbacks.get(error.code) || [];
      callbacks.forEach(cb => cb(error));

      this.logError(error);
    } else {
      this.logger.error('Unknown error', error);
    }
  }

  onError(code: ErrorCode, callback: (error: BlockchainError) => void): void {
    if (!this.errorCallbacks.has(code)) {
      this.errorCallbacks.set(code, []);
    }
    this.errorCallbacks.get(code)!.push(callback);
  }

  private logError(error: BlockchainError): void {
    const severity = this.getErrorSeverity(error.code);
    this.logger.error(
      `[${error.code}] ${error.message}`,
      { severity, details: error.details }
    );
  }

  private getErrorSeverity(code: ErrorCode): 'low' | 'medium' | 'high' | 'critical' {
    const critical = [ErrorCode.TRANSACTION_FAILED, ErrorCode.PLUGIN_ERROR];
    const high = [ErrorCode.INSUFFICIENT_BALANCE, ErrorCode.INVALID_SIGNATURE];
    const medium = [ErrorCode.RPC_ERROR, ErrorCode.TIMEOUT];

    if (critical.includes(code)) return 'critical';
    if (high.includes(code)) return 'high';
    if (medium.includes(code)) return 'medium';
    return 'low';
  }

  getErrorStats(): Record<string, number> {
    const stats: Record<string, number> = {};
    for (const [code, count] of this.errorCounts) {
      stats[code] = count;
    }
    return stats;
  }

  clearStats(): void {
    this.errorCounts.clear();
  }
}
