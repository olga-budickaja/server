# 1. Base image
FROM node:20-alpine AS builder

WORKDIR /app

# 2. Copy package files
COPY package*.json ./

RUN npm install

# 3. Copy source
COPY . .

# 4. Build
RUN npm run build

# -------------------------

FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --only=production

COPY --from=builder /app/dist ./dist

EXPOSE 3000

CMD ["node", "dist/main.js"]
