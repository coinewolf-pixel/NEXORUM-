import { NetworkConfig } from '@types/network';
import { Logger } from '@infrastructure/Logger';
import { CacheLayer } from '@infrastructure/CacheLayer';

export class ChainRegistry {
  private chains: Map<string, NetworkConfig> = new Map();
  private chainAliases: Map<string, string> = new Map();
  private logger: Logger;
  private cache: CacheLayer;

  constructor() {
    this.logger = new Logger('ChainRegistry');
    this.cache = new CacheLayer('chain-registry');
  }

  async registerChain(id: string, config: NetworkConfig): Promise<void> {
    this.chains.set(id, config);
    this.chainAliases.set(config.name.toLowerCase(), id);
    await this.cache.set(`chain:${id}`, config, 3600);
    this.logger.info(`Chain registered: ${id}`);
  }

  async getChain(idOrName: string): Promise<NetworkConfig> {
    const cached = await this.cache.get<NetworkConfig>(`chain:${idOrName}`);
    if (cached) return cached;

    let chain = this.chains.get(idOrName);
    
    if (!chain) {
      const aliasId = this.chainAliases.get(idOrName.toLowerCase());
      chain = aliasId ? this.chains.get(aliasId) : undefined;
    }

    if (!chain) {
      throw new Error(`Chain not found: ${idOrName}`);
    }

    await this.cache.set(`chain:${idOrName}`, chain, 3600);
    return chain;
  }

  getAllChains(): NetworkConfig[] {
    return Array.from(this.chains.values());
  }

  getChainId(id: string): number | string {
    const chain = this.chains.get(id);
    return chain?.chainId || 0;
  }

  async removeChain(id: string): Promise<void> {
    const chain = this.chains.get(id);
    if (chain) {
      this.chainAliases.delete(chain.name.toLowerCase());
      this.chains.delete(id);
      await this.cache.delete(`chain:${id}`);
      this.logger.info(`Chain removed: ${id}`);
    }
  }
}
