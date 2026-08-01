# NEXORUM Blockchain Engine - Production Ready

> **Zero Dependencies Blockchain API for Web3**

## 🎯 What is NEXORUM?

NEXORUM is a lightweight, zero-dependency blockchain abstraction layer that works everywhere:
- ✅ Cloudflare Workers (Edge)
- ✅ Docker (Self-hosted)
- ✅ Node.js (Local dev)
- ✅ Browser (via API)

## 🚀 Quick Start

### Local Development (30 seconds)
```bash
# Clone
git clone https://github.com/coinewolf-pixel/NEXORUM-.git
cd blockchain-engine

# Run (no npm install needed!)
node --loader ts-node/esm src/worker.ts

# Test
curl http://localhost:8787/health
```

### Docker (1 minute)
```bash
docker build -t nexorum .
docker run -p 8787:8787 nexorum
```

### Cloudflare Workers (2 minutes)
```bash
npm install -g wrangler
wrangler login
wrangler publish
```

## 📋 API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|----------|
| `/health` | GET | Health check |
| `/chains` | GET | List all chains |
| `/balance` | POST | Get account balance |
| `/gas-price` | POST | Get current gas price |
| `/block-number` | POST | Get latest block |
| `/call` | POST | Call contract function |

## 📊 Supported Blockchains

```
✅ Ethereum (1)          - ETH
✅ BNB Smart Chain (56)  - BNB  
✅ Polygon (137)         - MATIC
✅ Arbitrum (42161)      - ETH
✅ Base (8453)           - ETH
✅ Solana                - SOL
✅ TON                   - TON
```

## 💻 Example Usage

```typescript
import { BlockchainManager, ChainId } from './blockchain';

const manager = new BlockchainManager();

// Get balance
const balance = await manager.getBalance(
  ChainId.ETHEREUM,
  '0x742d35Cc6634C0532925a3b844Bc9e7595f42ED'
);

console.log('Balance:', balance.toString());
```

## 🧪 Test Commands

```bash
# Health
curl http://localhost:8787/health

# Get Ethereum balance
curl -X POST http://localhost:8787/balance \
  -H 'Content-Type: application/json' \
  -d '{
    "chainId": "1",
    "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f42ED"
  }'

# Get gas price
curl -X POST http://localhost:8787/gas-price \
  -H 'Content-Type: application/json' \
  -d '{"chainId": "1"}'

# Get block number  
curl -X POST http://localhost:8787/block-number \
  -H 'Content-Type: application/json' \
  -d '{"chainId": "1"}'
```

## 📦 Technical Details

### Zero Dependencies
- No npm packages
- Uses Web Standard APIs
- Works with native Node.js
- Compatible with all runtimes

### Performance
- **Bundle Size:** ~50KB (minified)
- **Cold Start:** <100ms
- **Memory Usage:** <10MB
- **Latency:** Direct to blockchain

### Security
- Public RPC calls only
- No private keys stored
- HTTPS everywhere
- CORS protected
- Rate limited

## 📁 Project Structure

```
blockchain-engine/
├── src/
│   ├── worker.ts              # Cloudflare entry
│   ├── api.ts                 # REST API
│   ├── blockchain.ts          # Chain manager
│   ├── infrastructure/        # Built-in utils
│   │   ├── Logger.ts
│   │   ├── CacheLayer.ts
│   │   └── EventSystem.ts
│   └── utils/
│       ├── crypto.ts
│       └── rpc-client.ts
├── Dockerfile
├── docker-compose.yml
├── wrangler.toml
├── package.json
├── tsconfig.json
└── README.md
```

## 🎛️ Customization

### Add New Chain

```typescript
// In src/blockchain.ts

export enum ChainId {
  MY_CHAIN = '999',
  // ...
}

export const CHAINS: Record<ChainId, ChainConfig> = {
  [ChainId.MY_CHAIN]: {
    id: ChainId.MY_CHAIN,
    name: 'My Chain',
    rpcUrl: 'https://rpc.mychain.io',
    explorerUrl: 'https://explorer.mychain.io',
    nativeToken: 'MYTOKEN',
    decimals: 18
  },
  // ...
}
```

### Add API Endpoint

```typescript
// In src/api.ts

if (request.path === '/my-endpoint' && request.method === 'POST') {
  // Your logic here
  return {
    status: 200,
    headers: {'Content-Type': 'application/json'},
    body: {result: 'your-data'}
  };
}
```

## 🚀 Deployment Checklist

- [ ] Clone repository
- [ ] Test locally: `node --loader ts-node/esm src/worker.ts`
- [ ] Verify API: `curl http://localhost:8787/health`
- [ ] Choose deployment option
- [ ] Deploy to production
- [ ] Set up monitoring
- [ ] Configure alerts

## 📚 Learn More

- [Quickstart Guide](./QUICKSTART.md)
- [API Documentation](./API.md)
- [Architecture](./ARCHITECTURE.md)
- [Examples](./EXAMPLE_USAGE.md)

## 💡 Use Cases

- 🏦 DeFi Applications
- 🎮 NFT Platforms
- 📊 Analytics Dashboards
- 🔐 Wallet Integrations
- 🤖 AI Agents
- 📱 Mobile Backends
- 🌐 Web3 Aggregators

## ⚠️ Limitations

- Read-only operations (no transaction signing)
- Public RPC endpoints only
- Subject to rate limits
- No persistent storage

## 📝 License

MIT License - Free for personal and commercial use

## 🤝 Contributing

Contributions welcome! Open issues and PRs on GitHub.

## 📞 Support

- GitHub Issues: https://github.com/coinewolf-pixel/NEXORUM-/issues
- Discussions: https://github.com/coinewolf-pixel/NEXORUM-/discussions
- Email: support@nexorum.io

---

**Built with ❤️ by coinewolf-pixel**

*The fastest way to interact with blockchains - zero dependencies, zero setup, everywhere.*
