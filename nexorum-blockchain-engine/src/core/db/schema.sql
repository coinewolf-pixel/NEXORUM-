-- NEXORUM OS Blockchain Engine — Cloudflare D1 Schema
-- 11 таблиц для полноценного управления блокчейн-данными

-- 1. Сети блокчейнов
CREATE TABLE IF NOT EXISTS networks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    chain_id TEXT NOT NULL UNIQUE,
    symbol TEXT NOT NULL,
    rpc_urls TEXT NOT NULL, -- JSON array
    explorer_url TEXT,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Кошельки пользователей
CREATE TABLE IF NOT EXISTS wallets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    address TEXT NOT NULL UNIQUE,
    network TEXT NOT NULL,
    label TEXT,
    is_watch_only INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3. Транзакции
CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tx_hash TEXT NOT NULL UNIQUE,
    network TEXT NOT NULL,
    from_address TEXT NOT NULL,
    to_address TEXT NOT NULL,
    value TEXT,
    gas_used TEXT,
    gas_price TEXT,
    status TEXT DEFAULT 'pending',
    block_number INTEGER,
    confirmed_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 4. Токены
CREATE TABLE IF NOT EXISTS tokens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    contract_address TEXT NOT NULL UNIQUE,
    network TEXT NOT NULL,
    name TEXT NOT NULL,
    symbol TEXT NOT NULL,
    decimals INTEGER DEFAULT 18,
    total_supply TEXT,
    owner TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 5. Балансы токенов
CREATE TABLE IF NOT EXISTS token_balances (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    wallet_address TEXT NOT NULL,
    token_address TEXT NOT NULL,
    balance TEXT NOT NULL DEFAULT '0',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(wallet_address, token_address)
);

-- 6. NFT коллекции
CREATE TABLE IF NOT EXISTS nft_collections (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    contract_address TEXT NOT NULL UNIQUE,
    network TEXT NOT NULL,
    name TEXT NOT NULL,
    symbol TEXT,
    standard TEXT DEFAULT 'ERC721',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 7. NFT токены
CREATE TABLE IF NOT EXISTS nfts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    contract_address TEXT NOT NULL,
    token_id TEXT NOT NULL,
    owner_address TEXT NOT NULL,
    metadata_uri TEXT,
    name TEXT,
    image_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(contract_address, token_id)
);

-- 8. Смарт-контракты
CREATE TABLE IF NOT EXISTS smart_contracts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    address TEXT NOT NULL UNIQUE,
    network TEXT NOT NULL,
    name TEXT,
    abi TEXT, -- JSON
    bytecode TEXT,
    deployed_at DATETIME,
    deployer TEXT,
    verified INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 9. RPC эндпоинты
CREATE TABLE IF NOT EXISTS rpc_endpoints (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    network TEXT NOT NULL,
    url TEXT NOT NULL,
    priority INTEGER DEFAULT 0,
    is_private INTEGER DEFAULT 0,
    last_latency_ms INTEGER,
    last_checked_at DATETIME,
    is_healthy INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 10. AI аналитика
CREATE TABLE IF NOT EXISTS ai_analytics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    prompt TEXT,
    response TEXT,
    model TEXT DEFAULT 'gemini-2.0-flash',
    tokens_used INTEGER,
    latency_ms INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 11. Логи аудита
CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action TEXT NOT NULL,
    actor TEXT,
    target TEXT,
    details TEXT, -- JSON
    ip_address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Индексы
CREATE INDEX IF NOT EXISTS idx_tx_network ON transactions(network);
CREATE INDEX IF NOT EXISTS idx_tx_from ON transactions(from_address);
CREATE INDEX IF NOT EXISTS idx_tx_to ON transactions(to_address);
CREATE INDEX IF NOT EXISTS idx_wallet_network ON wallets(network);
CREATE INDEX IF NOT EXISTS idx_token_network ON tokens(network);
CREATE INDEX IF NOT EXISTS idx_nft_owner ON nfts(owner_address);
CREATE INDEX IF NOT EXISTS idx_rpc_network ON rpc_endpoints(network);
