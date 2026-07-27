import { Logger } from '@infrastructure/Logger';
import { CacheLayer } from '@infrastructure/CacheLayer';

export interface TransactionRecord {
  hash: string;
  from: string;
  to: string | null;
  value: bigint;
  blockNumber: number | bigint;
  timestamp: number;
  status: string;
}

export class HistoryManager {
  private logger: Logger;
  private cache: CacheLayer;
  private history: Map<string, TransactionRecord[]> = new Map();

  constructor() {
    this.logger = new Logger('HistoryManager');
    this.cache = new CacheLayer('history');
  }

  async addRecord(address: string, record: TransactionRecord): Promise<void> {
    const key = `history:${address}`;
    const records = this.history.get(key) || [];
    records.push(record);
    records.sort((a, b) => b.timestamp - a.timestamp);
    
    this.history.set(key, records);
    await this.cache.set(key, records, 7200);
    this.logger.debug(`Record added for ${address}`);
  }

  async getHistory(address: string, limit: number = 50): Promise<TransactionRecord[]> {
    const key = `history:${address}`;
    const cached = await this.cache.get<TransactionRecord[]>(key);
    if (cached) return cached.slice(0, limit);

    return (this.history.get(key) || []).slice(0, limit);
  }

  async clearHistory(address: string): Promise<void> {
    const key = `history:${address}`;
    this.history.delete(key);
    await this.cache.delete(key);
    this.logger.info(`History cleared for ${address}`);
  }
}
