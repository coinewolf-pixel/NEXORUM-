import { Logger } from '@infrastructure/Logger';
import { CacheLayer } from '@infrastructure/CacheLayer';
import { IBlockchainPlugin } from '@types/plugin';
import { InvalidAddressError } from '@types/errors';

export class BalanceManager {
  private logger: Logger;
  private cache: CacheLayer;

  constructor() {
    this.logger = new Logger('BalanceManager');
    this.cache = new CacheLayer('balances');
  }

  async getBalance(plugin: IBlockchainPlugin, address: string): Promise<bigint> {
    try {
      if (!this.isValidAddress(address)) {
        throw new InvalidAddressError(address);
      }

      const cacheKey = `${plugin.blockchain.type}:${address}`;
      const cached = await this.cache.get<bigint>(cacheKey);
      if (cached !== undefined) return cached;

      const balance = await plugin.getBalance(address);
      await this.cache.set(cacheKey, balance, 30);
      return balance;
    } catch (error) {
      this.logger.error(`Failed to get balance for ${address}`, error);
      throw error;
    }
  }

  async getBalances(plugin: IBlockchainPlugin, addresses: string[]): Promise<Map<string, bigint>> {
    const balances = new Map<string, bigint>();
    
    for (const address of addresses) {
      try {
        const balance = await this.getBalance(plugin, address);
        balances.set(address, balance);
      } catch (error) {
        this.logger.warn(`Failed to fetch balance for ${address}`, error);
      }
    }

    return balances;
  }

  async getBalanceFormatted(
    plugin: IBlockchainPlugin,
    address: string,
    decimals: number = 18
  ): Promise<string> {
    const balance = await this.getBalance(plugin, address);
    return this.formatBalance(balance, decimals);
  }

  private formatBalance(balance: bigint, decimals: number): string {
    const factor = BigInt(10 ** decimals);
    const whole = balance / factor;
    const fractional = balance % factor;
    return `${whole}.${fractional.toString().padStart(decimals, '0')}`;
  }

  private isValidAddress(address: string): boolean {
    return /^0x[a-fA-F0-9]{40}$/.test(address);
  }
}
