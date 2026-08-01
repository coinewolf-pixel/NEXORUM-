FROM node:18-alpine

WORKDIR /app

# Copy source files
COPY src ./src
COPY package.json .
COPY tsconfig.json .

# No npm install needed - zero dependencies!

# Create dist
RUN mkdir -p dist

# Expose port
EXPOSE 8787

# Run with tsx for TypeScript support
CMD ["node", "--loader", "ts-node/esm", "src/worker.ts"]
