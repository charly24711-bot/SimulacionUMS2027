# Imagen del simulador en modo sala (un solo proceso: estáticos + API).
FROM node:24-alpine

WORKDIR /app

# Dependencias primero (mejor cache de capas)
COPY package*.json ./
RUN npm ci

# Código y build
COPY . .
RUN npm run build

ENV NODE_ENV=production
ENV API_PROXY_PORT=5174
ENV API_ENABLED=false
ENV STUDY_ID=estudio-2027-01

EXPOSE 5174

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s \
  CMD wget -qO- http://127.0.0.1:5174/api/health || exit 1

CMD ["node", "server/api-proxy.mjs"]
