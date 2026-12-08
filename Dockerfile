# ---------- stage 1: api-build (compile the Fastify API) ----------
FROM node:22.23.5-alpine3.24 AS api-build
WORKDIR /app
COPY ./api/package.json ./api/package-lock.json ./
RUN npm ci
COPY ./api/tsconfig.json ./api/tsconfig.build.json ./
COPY ./api/src ./src
RUN npm run build

# ---------- stage 2: web-build (build the React site with Vite) ----------
FROM node:22.23.5-alpine3.24 AS web-build
WORKDIR /app
COPY ./web/package.json ./web/package-lock.json ./
RUN npm ci
COPY ./web/index.html ./web/tsconfig.json ./web/vite.config.ts ./web/tsconfig.app.json ./web/tsconfig.node.json ./
COPY ./web/public/ ./public
COPY ./web/src ./src
RUN npm run build

# ---------- stage 3: runtime (production deps + both build outputs) ----------
FROM node:22.23.5-alpine3.24 AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY ./api/package.json ./api/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=api-build /app/dist ./dist
COPY --from=web-build /app/dist ./public
# Tells the API to serve the site (see api/src/config.ts); resolved against WORKDIR /app.
ENV WEB_DIR=/app/public
USER node
EXPOSE 3001
CMD ["node", "dist/server.js"]
