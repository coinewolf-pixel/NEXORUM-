# NEXORUM Blockchain Engine - Quick Start Guide

## 🚀 Deployment Options

### Option 1: Local Development (Fastest)

```bash
# No setup needed!
node --loader ts-node/esm src/worker.ts

# Or using tsx
npx tsx src/worker.ts
```

✅ Runs on http://localhost:8787

### Option 2: Docker (Recommended)

```bash
# Build image
docker build -t nexorum-blockchain .

# Run container
docker run -p 8787:8787 nexorum-blockchain

# Or with compose
docker-compose up
```

✅ Runs on http://localhost:8787

### Option 3: Cloudflare Workers (Global)

```bash
# Install wrangler
npm install -g wrangler

# Login to Cloudflare
wrangler login

# Deploy
wrangler publish

# Test deployment
curl https://nexorum-blockchain-engine.workers.dev/health
```

✅ Deployed globally on Cloudflare edge

## 🧪 Testing

### Health Check
```bash
curl http://localhost:8787/health
```

Expected:
```json
{"status": "healthy", "timestamp": 1627482000000}
```

### Get Balance
```bash
curl -X POST http://localhost:8787/balance \
  -H "Content-Type: application/json" \
  -d '{
    "chainId": "1",
    "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f42ED"
  }'
```

### Get Gas Price
```bash
curl -X POST http://localhost:8787/gas-price \
  -H "Content-Type: application/json" \
  -d '{"chainId": "1"}'
```

### Get All Chains
```bash
curl http://localhost:8787/chains
```

## 📊 Supported Chains

```
ChainId: 1        → Ethereum
ChainId: 56       → BSC
ChainId: 137      → Polygon
ChainId: 42161    → Arbitrum
ChainId: 8453     → Base
ChainId: solana-mainnet → Solana
ChainId: ton-mainnet    → TON
```

## 🔧 Environment Variables (Optional)

Create `.dev.vars` for Cloudflare:

```
ENVIRONMENT=production
LOG_LEVEL=info
```

## 📦 Build Information

- **Zero Dependencies** ✅
- **Bundle Size:** ~50KB
- **Startup Time:** <100ms
- **Memory:** <10MB
- **TypeScript:** Full support

## 🎯 Next Steps

1. ✅ Choose deployment option
2. ✅ Test with health check
3. ✅ Try balance query
4. ✅ Integrate into your app

## ⚠️ Notes

- **No private key storage** - Use for queries only
- **Public RPC endpoints** - Rate limited
- **Read-only operations** - No transaction signing
- **CORS enabled** - Can call from browser

## 🆘 Troubleshooting

### "Cannot find module 'tsx'"
```bash
npx tsx src/worker.ts
```

### "Port 8787 already in use"
```bash
lsof -i :8787  # Find process
kill -9 <PID>  # Kill it
```

### "Cloudflare deployment failed"
```bash
wrangler login  # Re-authenticate
wrangler whoami # Check status
```

## 📞 Support

- GitHub: https://github.com/coinewolf-pixel/NEXORUM-
- Issues: https://github.com/coinewolf-pixel/NEXORUM-/issues
