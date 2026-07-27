# Plugin Development Guide

## Creating a Custom Plugin

This guide shows how to create a blockchain plugin for NEXORUM.

## Plugin Structure

Every plugin must implement the `IBlockchainPlugin` interface:

```typescript
export interface IBlockchainPlugin {
  name: string;
  version: string;
  blockchain: BlockchainConfig;
  
  initialize(): Promise<void>;
  destroy(): Promise<void>;
  
  getState(): Promise<BlockchainState>;
  getNetworks(): NetworkConfig[];
  
  sendTransaction(tx: Transaction): Promise<string>;
  getTransactionStatus(hash: string): Promise<any>;
  getTransactionReceipt(hash: string): Promise<TransactionReceipt | null>;
  
  call(to: string, data: string, from?: string): Promise<string>;
  getBalance(address: string): Promise<bigint>;
  getCode(address: string): Promise<string>;
  getStorageAt(address: string, slot: string): Promise<string>;
  
  estimateGas(tx: Transaction): Promise<bigint>;
  getGasPrice(): Promise<bigint>;
  
  getBlockNumber(): Promise<number | bigint>;
  getBlock(blockTag: string | number | bigint): Promise<any>;
  
  on(event: string, callback: (...args: any[]) => void): void;
  off(event: string, callback: (...args: any[]) => void): void;
}
```

## Example: Creating a Custom Chain Plugin

```typescript
import { IBlockchainPlugin } from '@types/plugin';
import { BlockchainConfig, BlockchainType } from '@types/blockchain';
import { NetworkConfig, NetworkFeature } from '@types/network';
import { Logger } from '@infrastructure/Logger';

export class MyChainPlugin implements IBlockchainPlugin {
  name = 'MyChain';
  version = '1.0.0';
  
  blockchain: BlockchainConfig = {
    type: 'mychain' as any,
    chainId: 999,
    name: 'MyChain',
    nativeToken: 'MYTOKEN',
    rpcEndpoints: ['https://rpc.mychain.io'],
    explorerUrl: 'https://explorer.mychain.io',
    enabled: true
  };

  private logger: Logger;

  constructor() {
    this.logger = new Logger('MyChainPlugin');
  }

  async initialize(): Promise<void> {
    this.logger.info('Initializing MyChain Plugin');
    // Initialize your RPC connections, setup listeners, etc.
  }

  async destroy(): Promise<void> {
    this.logger.info('Destroying MyChain Plugin');
    // Cleanup resources
  }

  getNetworks(): NetworkConfig[] {
    return [
      {
        id: 'mychain-mainnet',
        chainId: 999,
        name: 'MyChain Mainnet',
        symbol: 'MYTOKEN',
        decimals: 18,
        rpcEndpoints: [
          {
            url: 'https://rpc.mychain.io',
            priority: 100,
            enabled: true,
            rateLimitPerSecond: 100
          }
        ],
        explorerUrl: 'https://explorer.mychain.io',
        enabled: true,
        features: [
          NetworkFeature.EVM,
          NetworkFeature.SMART_CONTRACTS,
          NetworkFeature.TOKEN_CREATION
        ]
      }
    ];
  }

  async sendTransaction(tx: Transaction): Promise<string> {
    // Implement transaction sending
    return '0x...';
  }

  async getBalance(address: string): Promise<bigint> {
    // Implement balance fetching
    return 0n;
  }

  // ... implement other required methods
}
```

## Plugin Manifest

Create a `manifest.json` in your plugin directory:

```json
{
  "name": "MyChain Plugin",
  "version": "1.0.0",
  "description": "Plugin for MyChain blockchain",
  "author": "Your Name",
  "license": "MIT",
  "blockchain": "mychain",
  "supported_standards": ["ERC20", "ERC721"],
  "features": [
    "transactions",
    "tokens",
    "nfts",
    "smart_contracts"
  ],
  "entry_point": "./dist/index.js"
}
```

## Loading Custom Plugins

```typescript
import { BlockchainManager } from 'nexorum-blockchain-engine';
import { MyChainPlugin } from './my-chain-plugin';

const manager = new BlockchainManager();
await manager.initialize();

const plugin = new MyChainPlugin();
await manager.registerPlugin(plugin);

// Now you can use it
const balance = await manager.getPlugin('mychain').getBalance('0x...');
```

## Best Practices

1. **Error Handling**: Always use the standard `BlockchainError` classes
2. **Logging**: Use the `Logger` class for debugging
3. **Caching**: Use `CacheLayer` for expensive operations
4. **Events**: Emit events for important state changes
5. **Rate Limiting**: Respect rate limits on RPC endpoints
6. **Testing**: Write comprehensive tests for your plugin
7. **Documentation**: Document your plugin's features and limitations

## Testing

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { MyChainPlugin } from './my-chain-plugin';

describe('MyChainPlugin', () => {
  let plugin: MyChainPlugin;

  beforeEach(async () => {
    plugin = new MyChainPlugin();
    await plugin.initialize();
  });

  it('should get balance', async () => {
    const balance = await plugin.getBalance('0x...');
    expect(balance).toBeGreaterThanOrEqual(0n);
  });

  it('should handle invalid addresses', async () => {
    await expect(plugin.getBalance('invalid')).rejects.toThrow();
  });
});
```

## Publishing Your Plugin

1. Package your plugin as an npm module
2. Publish to npm registry
3. Submit to NEXORUM Plugin Registry
4. Get verified badge

## Support

- Documentation: https://docs.nexorum.io/plugins
- GitHub Discussions: https://github.com/nexorum/blockchain-engine/discussions
- Discord: https://discord.gg/nexorum
