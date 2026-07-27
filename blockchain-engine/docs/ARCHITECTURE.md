# Architecture Guide

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      API Layer                              │
│                                                             │
│  ┌──────────────────┐  ┌──────────────────────────────┐   │
│  │   REST API       │  │  Cloudflare Workers API      │   │
│  └────────┬─────────┘  └──────────────┬───────────────┘   │
└───────────┼──────────────────────────┼───────────────────┘
            │                          │
            └──────────────┬───────────┘
                           │
┌──────────────────────────┴──────────────────────────────────┐
│              Blockchain Manager (Core)                      │
│                                                             │
│  ┌────────────────────────────────────────────────────┐   │
│  │  Manager Orchestration                             │   │
│  │  - BlockchainManager                               │   │
│  │  - NetworkManager                                  │   │
│  │  - RpcManager                                      │   │
│  │  - ChainRegistry                                   │   │
│  └────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────┘
            │
┌───────────┴────────────────────────────────────────────────┐
│              Managers Layer                                │
│                                                            │
│  ┌─────────────────────��  ┌──────────────────────────┐  │
│  │  Transaction        │  │  Token                   │  │
│  │  Signature          │  │  NFT                     │  │
│  │  Gas                │  │  Bridge                  │  │
│  │  Balance            │  │  Swap                    │  │
│  └─────────────────────┘  │  Price                   │  │
│                           │  History                 │  │
│  ┌─────────────────────┐  │  Contract                │  │
│  │  Wallet Adapter     │  │  Explorer                │  │
│  └─────────────────────┘  └──────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
            │
┌───────────┴────────────────────────────────────────────────┐
│              Infrastructure Layer                          │
│                                                            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐ ┌────────────┐ │
│  │ Event    │  │ Cache    │  │ Queue    │ │ Error      │ │
│  │ System   │  │ Layer    │  │ System   │ │ Handler    │ │
│  └──────────┘  └──────────┘  └──────────┘ └────────────┘ │
│                                                            │
│  ┌──────────┐  ┌──────────┐                             │
│  │ Logger   │  │ Plugin   │                             │
│  │          │  │ Loader   │                             │
│  └──────────┘  └──────────┘                             │
└──────────────────────────────────────────────────────────┘
            │
┌───────────┴────────────────────────────────────────────────┐
│              Plugin Layer                                  │
│                                                            │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ │
│  │Ethereum│ │  BSC   │ │Polygon │ │Arbitum │ │  Base  │ │
│  └────────┘ └────────┘ └────────┘ └────────┘ └────────┘ │
│                                                            │
│  ┌────────┐ ┌────────┐ ┌─────────────────────────────┐  │
│  │ Solana │ │  TON   │ │  Custom Plugins (Extensible)│  │
│  └────────┘ └────────┘ └─────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
            │
┌───────────┴────────────────────────────────────────────────┐
│              Blockchain Networks                           │
│                                                            │
│  ┌──────────────────────────────────────────────────────┐ │
│  │                   RPC Endpoints                       │ │
│  │  - Primary Providers                                 │ │
│  │  - Backup Providers                                  │ │
│  │  - Load Balancing                                    │ │
│  │  - Fallback Mechanism                                │ │
│  └──────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
            │
    ┌───────┴────────┬──────────┬──────────┬─────────┐
    │                │          │          │         │
┌───▼──┐  ┌──────┐ ┌──▼──┐  ┌──▼──┐  ┌──▼──┐  ┌──▼──┐
│ ETH  │  │ BSC  │ │MATIC│  │ARB  │  │BASE │  │SOLANA│
└──────┘  └──────┘ └─────┘  └─────┘  └─────┘  └──────┘
```

## Data Flow

### Transaction Submission Flow

```
1. User submits transaction via API
   ↓
2. Request validation in API layer
   ↓
3. BlockchainManager routes to correct plugin
   ↓
4. TransactionManager prepares transaction
   ↓
5. SignatureManager signs (if needed)
   ↓
6. GasManager estimates and validates gas
   ↓
7. Plugin sends via RPC endpoint
   ↓
8. EventSystem emits 'transaction:created' event
   ↓
9. TransactionManager tracks confirmations
   ↓
10. EventSystem emits 'transaction:confirmed' event
   ↓
11. Response returned to user
```

### Balance Query Flow

```
1. User requests balance via API
   ↓
2. BalanceManager checks cache
   ↓
3. If not cached:
   - Query RpcManager
   - RpcManager selects best endpoint
   - Call eth_getBalance
   ↓
4. CacheLayer caches for 30 seconds
   ↓
5. Return formatted balance
```

## Component Responsibilities

### BlockchainManager
- Manage plugin lifecycle
- Route requests to plugins
- Coordinate managers
- Handle initialization/shutdown

### NetworkManager
- Maintain network configurations
- Track network health
- Enable/disable networks
- Manage RPC endpoints

### RpcManager
- Manage RPC provider connections
- Load balance requests
- Handle failover
- Track latency and health

### TransactionManager
- Send transactions
- Track confirmations
- Manage transaction state
- Emit transaction events

### BalanceManager
- Query balances
- Format values
- Validate addresses
- Cache results

### TokenManager
- Manage token metadata
- Track token prices
- Store token information
- Handle token operations

### CacheLayer
- In-memory caching
- TTL management
- Expiration handling
- Cache statistics

### EventSystem
- Emit blockchain events
- Track event history
- Support event listeners
- Enable event-driven architecture

### Logger
- Log messages at different levels
- Maintain log history
- Format log output
- Support debugging

## Database Schema

```sql
-- Transactions Table
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hash VARCHAR(255) UNIQUE NOT NULL,
  from_address VARCHAR(255) NOT NULL,
  to_address VARCHAR(255),
  chain_id VARCHAR(50) NOT NULL,
  value NUMERIC NOT NULL,
  gas_limit NUMERIC NOT NULL,
  gas_price NUMERIC,
  status VARCHAR(50) NOT NULL,
  block_number BIGINT,
  confirmations INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tokens Table
CREATE TABLE tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  address VARCHAR(255) NOT NULL,
  symbol VARCHAR(50) NOT NULL,
  name VARCHAR(255),
  decimals INT,
  chain_id VARCHAR(50) NOT NULL,
  total_supply NUMERIC,
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(address, chain_id)
);

-- Balances Table
CREATE TABLE balances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  address VARCHAR(255) NOT NULL,
  chain_id VARCHAR(50) NOT NULL,
  token_address VARCHAR(255),
  balance NUMERIC NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(address, chain_id, token_address)
);

-- Events Table
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type VARCHAR(100) NOT NULL,
  transaction_hash VARCHAR(255),
  data JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Performance Optimization

### Caching Strategy
- **Balance**: 30 seconds
- **Token Info**: 1 hour
- **Token Price**: 5 minutes
- **Block Data**: 2 minutes
- **Network Status**: 1 minute

### Database Indexing
```sql
CREATE INDEX idx_transactions_hash ON transactions(hash);
CREATE INDEX idx_transactions_from ON transactions(from_address);
CREATE INDEX idx_transactions_chain ON transactions(chain_id);
CREATE INDEX idx_tokens_address ON tokens(address, chain_id);
CREATE INDEX idx_balances_address ON balances(address, chain_id);
CREATE INDEX idx_events_type ON events(event_type);
```

### Connection Pooling
- Min connections: 5
- Max connections: 50
- Idle timeout: 30 seconds
- Max lifetime: 1 hour

## Security Considerations

1. **API Key Management**
   - Rotate keys regularly
   - Hash keys in database
   - Use rate limiting

2. **Private Key Handling**
   - Never store in code
   - Use secure vaults
   - Encrypt at rest

3. **Network Security**
   - Use HTTPS only
   - Implement CORS
   - Validate inputs
   - Use WAF

4. **Access Control**
   - Role-based access
   - API key scopes
   - IP whitelisting
   - Request signing

## Monitoring & Observability

### Metrics
- Request count and latency
- Error rates
- Cache hit ratio
- RPC endpoint health
- Transaction confirmations

### Logging
- All API requests/responses
- Plugin lifecycle events
- Error details
- Performance metrics

### Alerting
- High error rate (>5%)
- All RPC endpoints down
- Database connection issues
- Cache failures
- Memory usage >80%
