import { IBlockchainPlugin, PluginManifest } from '@types/plugin';
import { Logger } from './Logger';
import { PluginError } from '@types/errors';

export class PluginLoader {
  private logger: Logger;
  private loadedPlugins: Map<string, { plugin: IBlockchainPlugin; manifest: PluginManifest }> = new Map();

  constructor() {
    this.logger = new Logger('PluginLoader');
  }

  async loadPlugin(
    path: string,
    manifest: PluginManifest
  ): Promise<IBlockchainPlugin> {
    try {
      this.logger.info(`Loading plugin: ${manifest.name} v${manifest.version}`);

      const plugin = await this.requirePlugin(path);
      
      if (!this.validatePlugin(plugin)) {
        throw new Error('Plugin does not implement IBlockchainPlugin interface');
      }

      this.loadedPlugins.set(manifest.name, { plugin, manifest });
      this.logger.info(`Plugin loaded: ${manifest.name}`);
      return plugin;
    } catch (error) {
      throw new PluginError(`Failed to load plugin ${manifest.name}`, error);
    }
  }

  private async requirePlugin(path: string): Promise<IBlockchainPlugin> {
    const module = await import(path);
    return module.default || module;
  }

  private validatePlugin(plugin: any): plugin is IBlockchainPlugin {
    const required = [
      'name',
      'version',
      'blockchain',
      'initialize',
      'destroy',
      'getState',
      'getNetworks',
      'sendTransaction',
      'getTransactionStatus',
      'call',
      'getBalance',
      'estimateGas',
      'getBlockNumber'
    ];

    return required.every(method => typeof plugin[method] !== 'undefined');
  }

  getLoadedPlugins(): Map<string, PluginManifest> {
    const plugins = new Map<string, PluginManifest>();
    for (const [name, { manifest }] of this.loadedPlugins) {
      plugins.set(name, manifest);
    }
    return plugins;
  }

  async unloadPlugin(name: string): Promise<void> {
    const loaded = this.loadedPlugins.get(name);
    if (!loaded) {
      throw new PluginError(`Plugin not found: ${name}`);
    }

    try {
      await loaded.plugin.destroy();
      this.loadedPlugins.delete(name);
      this.logger.info(`Plugin unloaded: ${name}`);
    } catch (error) {
      throw new PluginError(`Failed to unload plugin ${name}`, error);
    }
  }
}
