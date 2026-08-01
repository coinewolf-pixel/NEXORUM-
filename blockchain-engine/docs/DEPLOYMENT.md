# Deployment Guide

## Local Development

### Prerequisites

- Node.js 18+
- npm or yarn
- Git

### Installation

```bash
git clone https://github.com/coinewolf-pixel/NEXORUM-.git
cd blockchain-engine
npm install
```

### Running Locally

```bash
npm run dev
```

The API will be available at `http://localhost:3000`

### Building

```bash
npm run build
```

## Docker Deployment

### Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY dist ./dist
COPY src ./src

EXPOSE 3000

CMD ["node", "dist/index.js"]
```

### Docker Compose

```yaml
version: '3.8'

services:
  blockchain-engine:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - LOG_LEVEL=info
    volumes:
      - ./config:/app/config
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data
    restart: unless-stopped

volumes:
  redis-data:
```

### Docker Commands

```bash
# Build image
docker build -t nexorum-blockchain-engine .

# Run container
docker run -p 3000:3000 nexorum-blockchain-engine

# Using Docker Compose
docker-compose up -d
```

## Cloudflare Workers Deployment

### Setup

```bash
npm install -g wrangler
wrangler login
```

### Configuration (wrangler.toml)

```toml
name = "nexorum-blockchain-engine"
main = "src/worker.ts"
compatibility_date = "2024-01-01"

[env.production]
vars = { ENVIRONMENT = "production" }

[env.staging]
vars = { ENVIRONMENT = "staging" }

[build]
cwd = "."
command = "npm install && npm run build"
```

### Deploy

```bash
# Deploy to staging
wrangler publish --env staging

# Deploy to production
wrangler publish --env production
```

## Kubernetes Deployment

### ConfigMap

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: blockchain-engine-config
data:
  config.json: |
    {
      "environment": "production",
      "log_level": "info",
      "cache_ttl": 300
    }
```

### Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: blockchain-engine
spec:
  replicas: 3
  selector:
    matchLabels:
      app: blockchain-engine
  template:
    metadata:
      labels:
        app: blockchain-engine
    spec:
      containers:
      - name: blockchain-engine
        image: nexorum/blockchain-engine:latest
        ports:
        - containerPort: 3000
        env:
        - name: NODE_ENV
          value: "production"
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 10
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5
        resources:
          requests:
            memory: "256Mi"
            cpu: "100m"
          limits:
            memory: "512Mi"
            cpu: "500m"
```

### Service

```yaml
apiVersion: v1
kind: Service
metadata:
  name: blockchain-engine-service
spec:
  selector:
    app: blockchain-engine
  ports:
  - protocol: TCP
    port: 80
    targetPort: 3000
  type: LoadBalancer
```

## Environment Variables

```bash
# Server
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# Logging
LOG_LEVEL=info
LOG_FORMAT=json

# RPC Endpoints
ETH_RPC_URL=https://eth.public.bloxroute.com
BSC_RPC_URL=https://bsc-dataseed1.binance.org:443
POLYGON_RPC_URL=https://polygon-rpc.com

# Cache
REDIS_URL=redis://localhost:6379
CACHE_TTL=300

# API
API_KEY=your-secret-key
CORS_ORIGIN=*

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/nexorum
```

## Monitoring

### Health Checks

```bash
curl http://localhost:3000/health
```

### Metrics

```bash
curl http://localhost:3000/metrics
```

### Logs

```bash
# Docker
docker logs -f <container-id>

# Kubernetes
kubectl logs -f deployment/blockchain-engine
```

## Scaling

### Horizontal Scaling

```bash
# Docker Compose
docker-compose up -d --scale blockchain-engine=3

# Kubernetes
kubectl scale deployment blockchain-engine --replicas=5
```

### Load Balancing

Use Nginx or HAProxy:

```nginx
upstream blockchain_engine {
  server localhost:3001;
  server localhost:3002;
  server localhost:3003;
}

server {
  listen 80;
  server_name api.nexorum.io;

  location / {
    proxy_pass http://blockchain_engine;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
  }
}
```

## Backup & Recovery

```bash
# Backup database
pg_dump nexorum > backup.sql

# Restore database
psql nexorum < backup.sql

# Backup Redis
redis-cli BGSAVE
```

## Security

1. **SSL/TLS**: Always use HTTPS in production
2. **API Keys**: Rotate keys regularly
3. **Rate Limiting**: Enable rate limiting
4. **CORS**: Restrict CORS origins
5. **Firewall**: Use Web Application Firewall (WAF)
6. **Secrets**: Store in environment variables or secret management

## Troubleshooting

### High Memory Usage

```bash
# Check Node process
node --max-old-space-size=4096 dist/index.js

# Clear cache
curl -X POST http://localhost:3000/admin/cache/clear
```

### RPC Errors

```bash
# Check RPC endpoint status
curl https://eth.public.bloxroute.com

# Switch to backup endpoint
# Configured in environment or config file
```

### Database Connection Issues

```bash
# Test connection
psql $DATABASE_URL -c "SELECT 1"

# Reset connection pool
curl -X POST http://localhost:3000/admin/db/reset
```

## Support

- Documentation: https://docs.nexorum.io
- Issues: https://github.com/coinewolf-pixel/NEXORUM-/issues
- Discord: https://discord.gg/nexorum
