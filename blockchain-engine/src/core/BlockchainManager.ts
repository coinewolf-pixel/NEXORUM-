import { BlockchainConfig, BlockchainType, IBlockchainPlugin, PluginRegistry } from '@types/*';
import { NetworkManager } from './NetworkManager';
import { RpcManager } from './RpcManager';
import { ChainRegistry } from './ChainRegistry';
import { EventSystem } from '@infrastructure/EventSystem';
import { Logger } from '@infrastructure/Logger';
import { BlockchainError, PluginError, ErrorCode } from '@types/errors';

export class BlockchainManager {
  private plugins: PluginRegistry = {};
  private networkManager: NetworkManager;
  private rpcManager: RpcManager;
  private chainRegistry: ChainRegistry;
  private eventSystem: EventSystem;
  private logger: Logger;
  private initialized = false;

  constructor() {
    this.networkManager = new NetworkManager();
    this.rpcManager = new RpcManager();
    this.chainRegistry = new ChainRegistry();
    this.eventSystem = new EventSystem();
    this.logger = new Logger('BlockchainManager');
  }

  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    this.logger.info('Initializing BlockchainManager');
    
    try {
      await this.rpcManager.initialize();
      this.initialized = true;
      this.eventSystem.emit('blockchain:initialized');
      this.logger.info('BlockchainManager initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize BlockchainManager', error);
      throw new BlockchainError(
        'Failed to initialize BlockchainManager',
        ErrorCode.UNKNOWN_ERROR,
        error
      );
    }
  }

  async registerPlugin(plugin: IBlockchainPlugin): Promise<void> {
    if (!this.initialized) {
      await this.initialize();
    }

    const pluginKey = plugin.blockchain.type;
    
    if (this.plugins[pluginKey]) {
      throw new PluginError(
        `Plugin for ${pluginKey} already registered`
      );
    }

    try {
      this.logger.info(`Registering plugin: ${plugin.name} v${plugin.version}`);
      
      await plugin.initialize();
      
      this.plugins[pluginKey] = plugin;
      
      for (const network of plugin.getNetworks()) {
        await this.networkManager.addNetwork(network);
        await this.chainRegistry.registerChain(network.id, network);
      }
      
      this.eventSystem.emit('plugin:registered', { plugin: plugin.name });
      this.logger.info(`Plugin registered: ${plugin.name}`);
    } catch (error) {
      this.logger.error(`Failed to register plugin ${plugin.name}`, error);
      throw new PluginError(
        `Failed to register plugin: ${plugin.name}`,
        error
      );
    }
  }

  async unregisterPlugin(blockchainType: BlockchainType | string): Promise<void> {
    const plugin = this.plugins[blockchainType];
    
    if (!plugin) {
      throw new PluginError(`Plugin not found: ${blockchainType}`);
    }

    try {
      this.logger.info(`Unregistering plugin: ${plugin.name}`);
      
      await plugin.destroy();
      delete this.plugins[blockchainType];
      
      this.eventSystem.emit('plugin:unregistered', { plugin: plugin.name });
      this.logger.info(`Plugin unregistered: ${plugin.name}`);
    } catch (error) {
      this.logger.error(`Failed to unregister plugin ${plugin.name}`, error);
      throw new PluginError(
        `Failed to unregister plugin: ${plugin.name}`,
        error
      );
    }
  }

  getPlugin(blockchainType: BlockchainType | string): IBlockchainPlugin {
    const plugin = this.plugins[blockchainType];
    
    if (!plugin) {
      throw new PluginError(`Plugin not found: ${blockchainType}`);
    }
    
    return plugin;
  }

  getRegisteredPlugins(): string[] {
    return Object.keys(this.plugins);
  }

  getNetworkManager(): NetworkManager {
    return this.networkManager;
  }

  getRpcManager(): RpcManager {
    return this.rpcManager;
  }

  getChainRegistry(): ChainRegistry {
    return this.chainRegistry;
  }

  getEventSystem(): EventSystem {
    return this.eventSystem;
  }

  async destroy(): Promise<void> {
    this.logger.info('Destroying BlockchainManager');
    
    const pluginKeys = Object.keys(this.plugins);
    for (const key of pluginKeys) {
      await this.unregisterPlugin(key);
    }
    
    await this.rpcManager.destroy();
    this.initialized = false;
    this.eventSystem.emit('blockchain:destroyed');
  }
}
