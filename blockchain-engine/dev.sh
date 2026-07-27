#!/bin/bash

# Development server
echo "🚀 Starting NEXORUM Blockchain Engine..."
echo ""
echo "📝 Installing dependencies (TypeScript support only)..."
npm install --save-dev tsx 2>/dev/null || echo "Using system node"

echo ""
echo "🔌 Starting server on http://localhost:8787..."
echo ""

# Try tsx first, fallback to node
if command -v tsx &> /dev/null; then
  tsx src/worker.ts
else
  node --loader ts-node/esm src/worker.ts
fi
