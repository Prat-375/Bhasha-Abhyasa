# syntax=docker/dockerfile:1

# ── Stage 1: build the static site ────────────────────────────────
FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Empty means "same origin": the browser calls /api/... on this server and nginx forwards it.
# Pass --build-arg VITE_API_URL=https://... to call a backend on another address instead.
ARG VITE_API_URL=""
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# ── Stage 2: serve it with nginx, not as root ─────────────────────
# Official unprivileged image: runs as user 101 on port 8080 and also under OpenShift's random user ID.
FROM nginxinc/nginx-unprivileged:stable-alpine
ENV BACKEND_URL=http://backend:5000 \
    NGINX_RESOLVER=127.0.0.11
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
# Links the image on GitHub Container Registry to this repository.
LABEL org.opencontainers.image.source="https://github.com/Prat-375/Bhasha-Abhyasa"

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
