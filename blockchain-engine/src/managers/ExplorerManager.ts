import { Logger } from '@infrastructure/Logger';
import { CacheLayer } from '@infrastructure/CacheLayer';

export interface ExplorerConfig {
  chainId: number | string;
  baseUrl: string;
  apiKey?: string;
  blockPath: string;
  addressPath: string;
  transactionPath: string;
  tokenPath: string;
}

export class ExplorerManager {
  private logger: Logger;
  private cache: CacheLayer;
  private explorers: Map<string, ExplorerConfig> = new Map();

  constructor() {
    this.logger = new Logger('ExplorerManager');
    this.cache = new CacheLayer('explorer');
  }

  async registerExplorer(chainId: number | string, config: ExplorerConfig): Promise<void> {
    this.explorers.set(String(chainId), config);
    this.logger.info(`Explorer registered for chain ${chainId}`);
  }

  getExplorer(chainId: number | string): ExplorerConfig | null {
    return this.explorers.get(String(chainId)) || null;
  }

  getBlockUrl(chainId: number | string, blockNumber: number | bigint): string | null {
    const explorer = this.getExplorer(chainId);
    if (!explorer) return null;
    return `${explorer.baseUrl}${explorer.blockPath}${blockNumber}`;
  }

  getAddressUrl(chainId: number | string, address: string): string | null {
    const explorer = this.getExplorer(chainId);
    if (!explorer) return null;
    return `${explorer.baseUrl}${explorer.addressPath}${address}`;
  }

  getTransactionUrl(chainId: number | string, hash: string): string | null {
    const explorer = this.getExplorer(chainId);
    if (!explorer) return null;
    return `${explorer.baseUrl}${explorer.transactionPath}${hash}`;
  }

  getTokenUrl(chainId: number | string, address: string): string | null {
    const explorer = this.getExplorer(chainId);
    if (!explorer) return null;
    return `${explorer.baseUrl}${explorer.tokenPath}${address}`;
  }
}
