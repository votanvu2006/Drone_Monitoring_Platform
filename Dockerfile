FROM node:24-bookworm-slim AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY frontend/ ./
COPY data/frontend.snapshot.json data/records.json /app/data/
RUN npm run build

FROM node:24-bookworm-slim AS backend-build
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY backend/ ./
RUN npm run build && npm prune --omit=dev --ignore-scripts --no-audit --no-fund

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
ENV DEMO_WEB_ROOT=/app/web
ENV PORT=3000
COPY --from=backend-build /app/backend/dist ./dist
COPY --from=backend-build /app/backend/node_modules ./node_modules
COPY --from=backend-build /app/backend/scripts/start-demo.mjs ./backend/scripts/start-demo.mjs
COPY --from=frontend-build /app/frontend/dist ./web
COPY data/seed.sql ./data/seed.sql
COPY data/ensure-demo-waypoint-verifier.sql ./data/ensure-demo-waypoint-verifier.sql
USER node
EXPOSE 3000
CMD ["node", "backend/scripts/start-demo.mjs"]
