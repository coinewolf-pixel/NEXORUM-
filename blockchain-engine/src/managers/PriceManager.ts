import { TokenPrice } from '@types/token';
import { Logger } from '@infrastructure/Logger';
import { CacheLayer } from '@infrastructure/CacheLayer';

export class PriceManager {
  private logger: Logger;
  private cache: CacheLayer;
  private prices: Map<string, TokenPrice> = new Map();

  constructor() {
    this.logger = new Logger('PriceManager');
    this.cache = new CacheLayer('prices');
  }

  async setPrice(chainId: number | string, address: string, price: TokenPrice): Promise<void> {
    const key = `${chainId}:${address}`;
    this.prices.set(key, price);
    await this.cache.set(`price:${key}`, price, 300);
  }

  async getPrice(chainId: number | string, address: string): Promise<TokenPrice | null> {
    const key = `${chainId}:${address}`;
    const cached = await this.cache.get<TokenPrice>(`price:${key}`);
    if (cached) return cached;

    return this.prices.get(key) || null;
  }

  async getPriceHistory(
    chainId: number | string,
    address: string,
    days: number = 7
  ): Promise<TokenPrice[]> {
    this.logger.debug(`Fetching price history for ${address} last ${days} days`);
    return [];
  }

  async getAllPrices(): Promise<TokenPrice[]> {
    return Array.from(this.prices.values());
  }

  async updatePrices(prices: Map<string, TokenPrice>): Promise<void> {
    for (const [key, price] of prices) {
      this.prices.set(key, price);
      await this.cache.set(`price:${key}`, price, 300);
    }
    this.logger.info(`Updated ${prices.size} prices`);
  }
}
