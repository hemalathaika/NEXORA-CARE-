FROM node:24-bookworm-slim AS compile
WORKDIR /srv
COPY backend/package*.json ./
RUN npm ci
COPY backend/tsconfig.json ./
COPY backend/src ./src
RUN npm run build && cp src/db/schema.sql dist/db/schema.sql && npm prune --omit=dev

FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates clamav && rm -rf /var/lib/apt/lists/*
WORKDIR /srv
ENV NODE_ENV=production BIND_HOST=0.0.0.0 UPLOAD_DIR=/srv/uploads
COPY --from=compile /srv/package*.json ./
COPY --from=compile /srv/node_modules ./node_modules
COPY --from=compile /srv/dist ./dist
COPY backend/reader ./reader
RUN npm ci --prefix ./reader --omit=dev
COPY backend/data ./data
COPY backend/ops ./ops
COPY assistant/handler.mjs /assistant/handler.mjs
COPY assistant/ui /assistant/ui
COPY assistant/data /assistant/data
COPY assistant/models /assistant/models
COPY assistant/src /assistant/src
USER node
HEALTHCHECK --interval=30s --timeout=6s CMD node -e "fetch('http://127.0.0.1:4000/api/health',{signal:AbortSignal.timeout(4500)}).then(r=>{if(!r.ok)process.exit(1)})"
CMD ["node","dist/server.js"]
