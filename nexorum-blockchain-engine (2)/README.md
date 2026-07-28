# ⛓️ NEXORUM OS — Blockchain Engine

> **Модульное ядро блокчейна** для NEXORUM OS. Поддерживает мульти-сетевую архитектуру через плагины, AI-аналитику, токен-лаунчпад и агрегацию портфеля.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF)](https://vitejs.dev/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare%20Workers-Edge-orange)](https://workers.cloudflare.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## 🚀 Быстрый старт

```bash
# Клонирование
git clone https://github.com/your-org/nexorum-blockchain-engine.git
cd nexorum-blockchain-engine

# Установка зависимостей
npm install

# Локальный запуск (Express + Vite)
npm run dev

# Локальная симуляция Cloudflare Workers
npm run dev:worker
```

Открой [http://localhost:3000](http://localhost:3000)

---

## 🏗️ Архитектура

```
┌─────────────────────────────────────────────┐
│           NEXORUM OS Frontend               │
│         (React 19 + Tailwind CSS)           │
└──────────────────┬──────────────────────────┘
                   │
┌──────────────────▼──────────────────────────┐
│         REST API (Express / Worker)         │
│         /api/v1/*  →  API Router            │
└──────────────────┬──────────────────────────┘
                   │
┌──────────────────▼──────────────────────────┐
│      BlockchainManager (Plugin Engine)      │
│  ┌─────────────┐  ┌─────────────┐          │
│  │  Ethereum   │  │   Solana    │  + ...   │
│  │   Plugin    │  │   Plugin    │          │
│  └─────────────┘  └─────────────┘          │
└─────────────────────────────────────────────┘
```

---

## 📡 API Endpoints

| Method | Endpoint | Описание |
|--------|----------|----------|
| `GET` | `/api/v1/health` | Health check |
| `GET` | `/api/v1/networks` | Список сетей |
| `GET` | `/api/v1/rpc/status` | RPC benchmark |
| `POST` | `/api/v1/transactions/simulate` | Симуляция транзакции |
| `POST` | `/api/v1/tokens/create` | Создание токена |
| `GET` | `/api/v1/portfolio/:address` | Портфель |
| `GET` | `/api/v1/db/schema` | DDL схемы |

---

## 🛠️ Технологии

- **Frontend:** React 19, Tailwind CSS 4, Motion, Lucide Icons
- **Backend:** Express (dev) / Cloudflare Workers (prod)
- **Blockchain:** Ethers.js v6, Web3 APIs
- **AI:** Google GenAI (Gemini) для аналитики
- **Database:** Cloudflare D1 (SQLite)

---

## 📄 Лицензия

[MIT](LICENSE) © NEXORUM OS
