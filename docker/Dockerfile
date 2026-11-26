# Multi-stage Docker build for Enzyme Thermostability AI Platform
FROM node:20-slim AS frontend-builder
WORKDIR /app/client
COPY client/package*.json ./
RUN npm install
COPY client/ ./
RUN npm run build

FROM python:3.11-slim
WORKDIR /app

# Install system dependencies & Node.js runtime
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get install -y nodejs \
    && rm -rf /var/lib/apt/lists/*

# Install PyTorch CPU and scientific computing libraries
RUN pip install --no-cache-dir torch numpy scipy pandas scikit-learn

# Copy root & server dependencies
COPY package*.json ./
COPY server/package*.json ./server/
RUN npm install

# Copy application source code
COPY . .

# Copy compiled frontend from stage 1
COPY --from=frontend-builder /app/client/dist ./client/dist

ENV NODE_ENV=production
ENV PORT=5000
ENV PYTHON_BIN=python3

EXPOSE 5000

CMD ["node", "server/index.js"]
