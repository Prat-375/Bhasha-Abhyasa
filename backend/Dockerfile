# syntax=docker/dockerfile:1

# ── Stage 1: install production dependencies only ─────────────────
FROM node:24-slim AS deps
WORKDIR /app
# Dev tools (tests, in-memory MongoDB) never enter the image.
ENV MONGOMS_DISABLE_POSTINSTALL=1
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# ── Stage 2: the image that runs ──────────────────────────────────
FROM node:24-slim
ENV NODE_ENV=production \
    PORT=5000
WORKDIR /app

# Owned by user 1000, group 0. Files are world-readable, so OpenShift's random user ID can run the app too.
COPY --from=deps --chown=1000:0 /app/node_modules ./node_modules
COPY --chown=1000:0 package.json ./
COPY --chown=1000:0 src ./src

# Never run as root.
USER 1000

# Links the image on GitHub Container Registry to this repository.
LABEL org.opencontainers.image.source="https://github.com/Prat-375/Bhasha-Abhyasa"

EXPOSE 5000

# Uses Node's built-in fetch, so the image needs no curl.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD ["node", "-e", "fetch('http://localhost:' + (process.env.PORT || 5000) + '/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]

# node directly, not npm start: the app gets stop signals and shuts down cleanly.
CMD ["node", "src/index.js"]
