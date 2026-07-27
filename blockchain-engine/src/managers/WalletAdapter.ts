import { WalletType, WalletConfig, WalletAccount, WalletPortfolio } from '@types/wallet';
import { Logger } from '@infrastructure/Logger';
import { CacheLayer } from '@infrastructure/CacheLayer';

export class WalletAdapter {
  private logger: Logger;
  private cache: CacheLayer;
  private wallets: Map<string, WalletConfig> = new Map();
  private connections: Map<string, WalletAccount> = new Map();

  constructor() {
    this.logger = new Logger('WalletAdapter');
    this.cache = new CacheLayer('wallets');
  }

  async registerWallet(walletType: WalletType, config: WalletConfig): Promise<void> {
    this.wallets.set(walletType, config);
    this.logger.info(`Wallet registered: ${walletType}`);
  }

  async connectWallet(walletType: WalletType, chainId: number | string): Promise<WalletAccount | null> {
    const walletConfig = this.wallets.get(walletType);
    if (!walletConfig) {
      this.logger.warn(`Wallet not found: ${walletType}`);
      return null;
    }

    this.logger.info(`Connecting wallet: ${walletType} on chain ${chainId}`);
    return null;
  }

  async disconnectWallet(walletType: WalletType): Promise<void> {
    const key = walletType;
    this.connections.delete(key);
    this.logger.info(`Wallet disconnected: ${walletType}`);
  }

  async getPortfolio(address: string): Promise<WalletPortfolio | null> {
    const cacheKey = `portfolio:${address}`;
    const cached = await this.cache.get<WalletPortfolio>(cacheKey);
    if (cached) return cached;

    this.logger.debug(`Fetching portfolio for ${address}`);
    return null;
  }

  async updatePortfolio(address: string, portfolio: WalletPortfolio): Promise<void> {
    const cacheKey = `portfolio:${address}`;
    await this.cache.set(cacheKey, portfolio, 300);
    this.logger.debug(`Portfolio updated for ${address}`);
  }

  isWalletConnected(walletType: WalletType): boolean {
    return this.connections.has(walletType);
  }
}
