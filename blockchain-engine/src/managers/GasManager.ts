import { GasEstimate } from '@types/transaction';
import { Logger } from '@infrastructure/Logger';
import { CacheLayer } from '@infrastructure/CacheLayer';
import { IBlockchainPlugin } from '@types/plugin';

export class GasManager {
  private logger: Logger;
  private cache: CacheLayer;
  private gasMultipliers: Map<string, number> = new Map();

  constructor() {
    this.logger = new Logger('GasManager');
    this.cache = new CacheLayer('gas');
  }

  async estimateGas(
    plugin: IBlockchainPlugin,
    to: string | null,
    data: string = '0x',
    value: bigint = 0n
  ): Promise<GasEstimate> {
    try {
      const cacheKey = `gas:${to}:${data}`;
      const cached = await this.cache.get<GasEstimate>(cacheKey);
      if (cached) return cached;

      const gasLimit = await plugin.estimateGas({
        hash: '',
        from: '',
        to,
        value,
        data,
        gasLimit: 0n,
        nonce: 0,
        chainId: plugin.blockchain.chainId,
        status: 'pending' as any
      });

      const gasPrice = await this.getGasPrice(plugin);
      const estimatedCost = gasLimit * gasPrice;

      const estimate: GasEstimate = {
        gasLimit,
        gasPrice,
        estimatedCost
      };

      await this.cache.set(cacheKey, estimate, 60);
      return estimate;
    } catch (error) {
      this.logger.error('Gas estimation failed', error);
      throw error;
    }
  }

  async getGasPrice(plugin: IBlockchainPlugin): Promise<bigint> {
    try {
      const cacheKey = 'gas-price';
      const cached = await this.cache.get<bigint>(cacheKey);
      if (cached) return cached;

      const gasPrice = await plugin.getGasPrice();
      await this.cache.set(cacheKey, gasPrice, 30);
      return gasPrice;
    } catch (error) {
      this.logger.error('Failed to get gas price', error);
      throw error;
    }
  }

  setGasMultiplier(chainId: string, multiplier: number): void {
    this.gasMultipliers.set(chainId, multiplier);
    this.logger.info(`Gas multiplier set for ${chainId}: ${multiplier}x`);
  }

  getGasMultiplier(chainId: string): number {
    return this.gasMultipliers.get(chainId) || 1.0;
  }
}
