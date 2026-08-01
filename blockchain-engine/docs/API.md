# API Documentation

## Overview

NEXORUM Blockchain Engine provides a comprehensive REST API and Cloudflare Workers API for interacting with multiple blockchains.

## Base URLs

- **REST API**: `http://localhost:3000/api`
- **Cloudflare Workers**: `https://blockchain-engine.workers.dev/api`

## Authentication

All API requests require an API key in the headers:

```bash
curl -H "Authorization: Bearer YOUR_API_KEY" https://api.nexorum.io/api/balance
```

## Endpoints

### Health Check

```http
GET /health
```

Response:
```json
{
  "status": "healthy",
  "timestamp": 1627482000000
}
```

### Get Blockchains

```http
GET /blockchains
```

Response:
```json
{
  "blockchains": [
    "ethereum",
    "bsc",
    "polygon",
    "arbitrum",
    "base",
    "solana",
    "ton"
  ]
}
```

### Get Networks

```http
GET /networks
```

Response:
```json
{
  "networks": [
    {
      "id": "ethereum-mainnet",
      "chainId": 1,
      "name": "Ethereum Mainnet",
      "symbol": "ETH",
      "decimals": 18,
      "enabled": true
    }
  ]
}
```

### Get Balance

```http
POST /balance
Content-Type: application/json

{
  "chainId": "ethereum",
  "address": "0x1234567890123456789012345678901234567890"
}
```

Response:
```json
{
  "balance": "1000000000000000000",
  "address": "0x1234567890123456789012345678901234567890"
}
```

### Send Transaction

```http
POST /transaction/send
Content-Type: application/json

{
  "chainId": "ethereum",
  "from": "0x...",
  "to": "0x...",
  "value": "1000000000000000000",
  "data": "0x",
  "gasLimit": "21000"
}
```

Response:
```json
{
  "hash": "0x...",
  "status": "pending"
}
```

### Get Transaction

```http
GET /transaction/{hash}
```

Response:
```json
{
  "hash": "0x...",
  "from": "0x...",
  "to": "0x...",
  "value": "1000000000000000000",
  "status": "confirmed",
  "blockNumber": 17000000,
  "confirmations": 12
}
```

## Error Responses

All errors follow this format:

```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": {}
}
```

### Error Codes

- `NETWORK_ERROR` - Network connectivity issue
- `RPC_ERROR` - RPC provider error
- `INVALID_ADDRESS` - Invalid blockchain address
- `INVALID_SIGNATURE` - Signature verification failed
- `INSUFFICIENT_BALANCE` - Insufficient funds for transaction
- `INVALID_TRANSACTION` - Invalid transaction parameters
- `TRANSACTION_FAILED` - Transaction execution failed
- `GAS_ESTIMATION_FAILED` - Failed to estimate gas
- `RATE_LIMIT_EXCEEDED` - Rate limit exceeded
- `TIMEOUT` - Request timeout

## Rate Limiting

- **Free Tier**: 100 requests per minute
- **Pro Tier**: 1000 requests per minute
- **Enterprise**: Unlimited

Rate limit headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 99
X-RateLimit-Reset: 1627482060
```

## Webhooks

Subscribe to events:

```http
POST /webhooks
Content-Type: application/json

{
  "url": "https://your-app.com/webhook",
  "events": [
    "transaction.confirmed",
    "transaction.failed"
  ]
}
```

## SDK Usage

```typescript
import { BlockchainManager } from 'nexorum-blockchain-engine';
import { EthereumPlugin } from 'nexorum-blockchain-engine/plugins';

const manager = new BlockchainManager();
await manager.initialize();
await manager.registerPlugin(new EthereumPlugin());

const balance = await manager.getPlugin('ethereum').getBalance('0x...');
console.log('Balance:', balance);
```

## Pagination

List endpoints support pagination:

```http
GET /transactions?page=1&limit=50
```

Response:
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 1000,
    "pages": 20
  }
}
```

## Support

For API support, visit:
- Documentation: https://docs.nexorum.io
- Discord: https://discord.gg/nexorum
- Email: support@nexorum.io
