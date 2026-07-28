import { IBlockchainPlugin, NetworkStatus, PortfolioData, TokenLaunchParams, ApiResponse } from '../types/index';
import { EthereumPlugin } from '../plugins/EthereumPlugin';
import { SolanaPlugin } from '../plugins/SolanaPlugin';

export class PluginLoader {
  private plugins: Map<string, IBlockchainPlugin> = new Map();

  registerPlugin(plugin: IBlockchainPlugin) {
    this.plugins.set(plugin.name, plugin);
  }

  getPlugin(name: string): IBlockchainPlugin | undefined {
    return this.plugins.get(name);
  }

  getAllPlugins(): IBlockchainPlugin[] {
    return Array.from(this.plugins.values());
  }

  getActivePlugins(): IBlockchainPlugin[] {
    return this.getAllPlugins().filter((p) => p.isActive);
  }
}

export class BlockchainManager {
  pluginLoader = new PluginLoader();
  private booted = false;

  async bootEngine(): Promise<void> {
    if (this.booted) return;

    // Register default plugins
    this.pluginLoader.registerPlugin(new EthereumPlugin());
    this.pluginLoader.registerPlugin(new SolanaPlugin());

    this.booted = true;
    console.log('[NEXORUM] Blockchain Engine booted with', this.pluginLoader.getAllPlugins().length, 'plugins');
  }

  async getNetworkStatuses(): Promise<NetworkStatus[]> {
    const plugins = this.pluginLoader.getActivePlugins();
    const statuses: NetworkStatus[] = [];

    for (const plugin of plugins) {
      if ('getStatus' in plugin) {
        try {
          const status = await (plugin as any).getStatus();
          statuses.push(status);
        } catch {
          statuses.push({
            name: plugin.name,
            chainId: plugin.chainId,
            rpcUrl: plugin.rpcUrls[0],
            latency: -1,
            blockHeight: 0,
            isHealthy: false,
          });
        }
      }
    }
    return statuses;
  }

  async getPortfolio(address: string): Promise<ApiResponse<PortfolioData>> {
    const plugins = this.pluginLoader.getActivePlugins();
    const networks = [];

    for (const plugin of plugins) {
      try {
        const balance = await plugin.getBalance(address);
        networks.push({
          network: plugin.name,
          nativeBalance: balance,
          tokens: [],
          nfts: [],
        });
      } catch {
        networks.push({
          network: plugin.name,
          nativeBalance: '0',
          tokens: [],
          nfts: [],
        });
      }
    }

    return {
      success: true,
      data: {
        address,
        networks,
        totalValueUsd: '0.00',
      },
      timestamp: new Date().toISOString(),
    };
  }

  async createToken(params: TokenLaunchParams): Promise<ApiResponse<{ contractAddress: string; txHash: string }>> {
    // Mock implementation — in production this would deploy a smart contract
    const mockAddress = '0x' + Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    const mockTxHash = '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');

    return {
      success: true,
      data: {
        contractAddress: mockAddress,
        txHash: mockTxHash,
      },
      timestamp: new Date().toISOString(),
    };
  }
}

// Singleton instance
export const NEXORUMEngine = new BlockchainManager();
