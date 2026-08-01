import { NetworkConfig, NetworkFeature, NetworkStatus, RpcEndpoint } from '@types/network';
import { Logger } from '@infrastructure/Logger';
import { CacheLayer } from '@infrastructure/CacheLayer';
import { BlockchainError, ErrorCode } from '@types/errors';

export class NetworkManager {
  private networks: Map<string, NetworkConfig> = new Map();
  private networkStatus: Map<string, NetworkStatus> = new Map();
  private logger: Logger;
  private cache: CacheLayer;

  constructor() {
    this.logger = new Logger('NetworkManager');
    this.cache = new CacheLayer('network');
  }

  async addNetwork(config: NetworkConfig): Promise<void> {
    if (this.networks.has(config.id)) {
      throw new BlockchainError(
        `Network already exists: ${config.id}`,
        ErrorCode.INVALID_PARAMS
      );
    }

    this.networks.set(config.id, config);
    this.logger.info(`Network added: ${config.name}`);
  }

  async removeNetwork(networkId: string): Promise<void> {
    if (!this.networks.has(networkId)) {
      throw new BlockchainError(
        `Network not found: ${networkId}`,
        ErrorCode.INVALID_PARAMS
      );
    }

    this.networks.delete(networkId);
    this.networkStatus.delete(networkId);
    this.logger.info(`Network removed: ${networkId}`);
  }

  getNetwork(networkId: string): NetworkConfig {
    const network = this.networks.get(networkId);
    if (!network) {
      throw new BlockchainError(
        `Network not found: ${networkId}`,
        ErrorCode.INVALID_PARAMS
      );
    }
    return network;
  }

  getAllNetworks(): NetworkConfig[] {
    return Array.from(this.networks.values());
  }

  getEnabledNetworks(): NetworkConfig[] {
    return Array.from(this.networks.values()).filter(n => n.enabled);
  }

  async getNetworkStatus(networkId: string): Promise<NetworkStatus> {
    const cached = await this.cache.get<NetworkStatus>(`status:${networkId}`);
    if (cached) return cached;

    const network = this.getNetwork(networkId);
    const status: NetworkStatus = {
      networkId,
      isHealthy: network.enabled,
      latency: 0,
      blockHeight: 0n,
      lastUpdate: Date.now()
    };

    await this.cache.set(`status:${networkId}`, status, 60);
    this.networkStatus.set(networkId, status);
    return status;
  }

  async updateNetworkStatus(networkId: string, status: Partial<NetworkStatus>): Promise<void> {
    const current = this.networkStatus.get(networkId) || await this.getNetworkStatus(networkId);
    const updated = { ...current, ...status, lastUpdate: Date.now() };
    this.networkStatus.set(networkId, updated);
    await this.cache.set(`status:${networkId}`, updated, 60);
  }

  enableNetwork(networkId: string): void {
    const network = this.getNetwork(networkId);
    network.enabled = true;
    this.logger.info(`Network enabled: ${networkId}`);
  }

  disableNetwork(networkId: string): void {
    const network = this.getNetwork(networkId);
    network.enabled = false;
    this.logger.info(`Network disabled: ${networkId}`);
  }

  hasFeature(networkId: string, feature: NetworkFeature): boolean {
    const network = this.getNetwork(networkId);
    return network.features.includes(feature);
  }

  addRpcEndpoint(networkId: string, endpoint: RpcEndpoint): void {
    const network = this.getNetwork(networkId);
    if (!network.rpcEndpoints.find(e => e.url === endpoint.url)) {
      network.rpcEndpoints.push(endpoint);
      this.logger.info(`RPC endpoint added: ${endpoint.url}`);
    }
  }

  removeRpcEndpoint(networkId: string, url: string): void {
    const network = this.getNetwork(networkId);
    const index = network.rpcEndpoints.findIndex(e => e.url === url);
    if (index !== -1) {
      network.rpcEndpoints.splice(index, 1);
      this.logger.info(`RPC endpoint removed: ${url}`);
    }
  }

  setPriority(networkId: string, url: string, priority: number): void {
    const network = this.getNetwork(networkId);
    const endpoint = network.rpcEndpoints.find(e => e.url === url);
    if (endpoint) {
      endpoint.priority = priority;
      network.rpcEndpoints.sort((a, b) => b.priority - a.priority);
    }
  }
}
