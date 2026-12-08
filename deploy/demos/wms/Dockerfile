# syntax=docker/dockerfile:1.7
#
# Image for the WMS Integrated live demo. The upstream repo ships no Dockerfile (its docker-compose.yml only starts
# PostgreSQL and Redis for development), so this one is copied into the clone (see README). One image serves the
# web app (`npm start`), the Integration Hub worker (`tsx src/worker/index.ts`), `prisma migrate deploy` and the demo
# data script. It keeps devDependencies (prisma CLI) on purpose: one simple image instead of three.

ARG NODE_VERSION=22
FROM node:${NODE_VERSION}-bookworm-slim AS app
# openssl: Prisma tooling. ca-certificates: outgoing webhooks over TLS.
RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl ca-certificates \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# Dependencies first (cached until package files change). `postinstall` runs `prisma generate`, which needs the schema
# and the Prisma config, so they are copied before `npm ci`. Nothing here connects to a database.
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
ENV DATABASE_URL=postgresql://build:build@127.0.0.1:5432/build
RUN npm ci

COPY . .
# Inlined into the browser bundle at build time.
ARG NEXT_PUBLIC_APP_URL=http://localhost:3000
ENV NEXT_PUBLIC_APP_URL=${NEXT_PUBLIC_APP_URL} \
    NODE_OPTIONS=--max-old-space-size=3072
RUN npx prisma generate && npx next build \
 && chown -R node:node /app/.next
ENV NODE_OPTIONS=

USER node
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health?live=1').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["npm", "run", "start"]
