# Jenkins inbound agent with Node 24: runs npm ci, lint, tests. Connects to the controller over WebSocket.
FROM jenkins/inbound-agent:latest-jdk21

# Same Node as production and the app images, copied from the official image (both are Debian).
COPY --from=node:24-slim /usr/local/bin/node /usr/local/bin/node
COPY --from=node:24-slim /usr/local/lib/node_modules /usr/local/lib/node_modules
USER root
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
 && ln -s /usr/local/lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx \
 && node --version && npm --version
USER jenkins
