# Example Usage

## Basic Setup

```typescript
import { BlockchainManager } from 'nexorum-blockchain-engine';
import { EthereumPlugin } from 'nexorum-blockchain-engine/plugins';
import { BSCPlugin } from 'nexorum-blockchain-engine/plugins';

// Initialize manager
const manager = new BlockchainManager();
await manager.initialize();

// Register plugins
await manager.registerPlugin(new EthereumPlugin());
await manager.registerPlugin(new BSCPlugin());
```

## Getting Balances

```typescript
// Get Ethereum balance
const ethPlugin = manager.getPlugin('ethereum');
const ethBalance = await ethPlugin.getBalance('0x742d35Cc6634C0532925a3b844Bc9e7595f42ED');
console.log('ETH Balance:', ethBalance.toString());

// Get BSC balance
const bscPlugin = manager.getPlugin('bsc');
const bscBalance = await bscPlugin.getBalance('0x742d35Cc6634C0532925a3b844Bc9e7595f42ED');
console.log('BSC Balance:', bscBalance.toString());
```

## Sending Transactions

```typescript
import { TransactionManager } from 'nexorum-blockchain-engine/managers';

const txManager = new TransactionManager(manager.getEventSystem());

const hash = await txManager.sendTransaction(ethPlugin, {
  from: '0x742d35Cc6634C0532925a3b844Bc9e7595f42ED',
  to: '0x1234567890123456789012345678901234567890',
  value: BigInt('1000000000000000000'), // 1 ETH
  gasLimit: BigInt('21000')
});

console.log('Transaction hash:', hash);
```

## Estimating Gas

```typescript
import { GasManager } from 'nexorum-blockchain-engine/managers';

const gasManager = new GasManager();

const gasEstimate = await gasManager.estimateGas(
  ethPlugin,
  '0x1234567890123456789012345678901234567890',
  '0x', // data
  BigInt('1000000000000000000') // value
);

console.log('Estimated gas:', gasEstimate.gasLimit.toString());
console.log('Estimated cost:', gasEstimate.estimatedCost.toString());
```

## Managing Tokens

```typescript
import { TokenManager } from 'nexorum-blockchain-engine/managers';
import { Token, TokenStandard } from '@types/token';

const tokenManager = new TokenManager();

// Register a token
const token: Token = {
  address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
  symbol: 'USDC',
  name: 'USD Coin',
  decimals: 6,
  totalSupply: BigInt('1000000000000000'),
  chainId: 1,
  standard: TokenStandard.ERC20,
  verified: true
};

await tokenManager.registerToken(token);

// Get token info
const tokenInfo = tokenManager.getToken(1, '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48');
console.log('Token:', tokenInfo);
```

## Event Listeners

```typescript
const eventSystem = manager.getEventSystem();

// Listen to transaction created
eventSystem.on('transaction:created', (data) => {
  console.log('Transaction created:', data.hash);
});

// Listen to transaction confirmed
eventSystem.on('transaction:confirmed', (data) => {
  console.log('Transaction confirmed:', data.hash);
  console.log('Confirmations:', data.confirmations);
});

// Listen to plugin registered
eventSystem.on('plugin:registered', (data) => {
  console.log('Plugin registered:', data.plugin);
});
```

## Getting Network Information

```typescript
const networkManager = manager.getNetworkManager();

// Get all networks
const networks = networkManager.getAllNetworks();
console.log('Available networks:', networks);

// Get enabled networks
const enabledNetworks = networkManager.getEnabledNetworks();
console.log('Enabled networks:', enabledNetworks);

// Get network status
const status = await networkManager.getNetworkStatus('ethereum-mainnet');
console.log('Network status:', status);
```

## Working with Contract Data

```typescript
import { ContractManager } from 'nexorum-blockchain-engine/managers';
import { Contract, ABI } from '@types/contract';

const contractManager = new ContractManager();

const abi: ABI[] = [
  {
    type: 'function',
    name: 'balanceOf',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view'
  }
];

const contract: Contract = {
  address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
  abi,
  verified: true
};

await contractManager.registerContract(1, contract.address, contract);
```

## Using REST API

```bash
# Health check
curl http://localhost:3000/health

# Get blockchains
curl http://localhost:3000/blockchains

# Get networks
curl http://localhost:3000/networks

# Get balance
curl -X POST http://localhost:3000/balance \
  -H "Content-Type: application/json" \
  -d '{
    "chainId": "ethereum",
    "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f42ED"
  }'

# Send transaction
curl -X POST http://localhost:3000/transaction/send \
  -H "Content-Type: application/json" \
  -d '{
    "chainId": "ethereum",
    "from": "0x742d35Cc6634C0532925a3b844Bc9e7595f42ED",
    "to": "0x1234567890123456789012345678901234567890",
    "value": "1000000000000000000",
    "gasLimit": "21000"
  }'
```

## Error Handling

```typescript
import { BlockchainError, ErrorCode, InvalidAddressError } from '@types/errors';

try {
  const balance = await ethPlugin.getBalance('invalid-address');
} catch (error) {
  if (error instanceof InvalidAddressError) {
    console.error('Invalid address provided');
  } else if (error instanceof BlockchainError) {
    console.error(`Blockchain error: ${error.code}`);
    console.error(`Message: ${error.message}`);
    console.error('Details:', error.details);
  } else {
    console.error('Unexpected error:', error);
  }
}
```

## Caching

```typescript
import { CacheLayer } from 'nexorum-blockchain-engine/infrastructure';

const cache = new CacheLayer('custom');

// Set value with 1 hour TTL
await cache.set('user:123:balance', '1000000000000000000', 3600);

// Get value
const balance = await cache.get('user:123:balance');
console.log('Cached balance:', balance);

// Check if key exists
const exists = await cache.has('user:123:balance');
console.log('Cache exists:', exists);

// Delete value
await cache.delete('user:123:balance');

// Get stats
const stats = cache.getStats();
console.log('Cache stats:', stats);
```

## Logging

```typescript
import { Logger } from 'nexorum-blockchain-engine/infrastructure';

const logger = new Logger('MyApp');

logger.setLevel('debug');

logger.debug('Debug message');
logger.info('Info message');
logger.warn('Warning message');
logger.error('Error message');
logger.fatal('Fatal error');

// Get logs
const logs = logger.getLogs(50);
console.log('Recent logs:', logs);
```

## Cleanup

```typescript
// When shutting down
await manager.destroy();
console.log('Blockchain Engine shut down successfully');
```
