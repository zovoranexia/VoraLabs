# syntax=docker/dockerfile:1.7
#
# Image for the Timor Fleet live demo. The upstream repo ships no Dockerfile, so this one is copied into the clone
# (see README). One image serves the web app (`npm start`), `prisma migrate deploy` and the demo-data script (tools):
# it keeps devDependencies (prisma CLI, tsx) on purpose, trading size for one simple image.

ARG NODE_VERSION=22
FROM node:${NODE_VERSION}-bookworm-slim AS app
# openssl: Prisma tooling. ca-certificates: Stripe / S3 over TLS.
RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl ca-certificates \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 \
    TZ=Asia/Dili

# Dependencies first (cached until package files change). `postinstall` runs `prisma generate`, which needs the schema
# and the Prisma config, so they are copied before `npm ci`. Nothing here connects to a database.
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
ENV DATABASE_URL=postgresql://build:build@127.0.0.1:5432/build
RUN npm ci

COPY . .
# Publishable Stripe key is inlined into the browser bundle at build time (empty = card option shown as unavailable).
ARG NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
ENV NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=${NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY} \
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
  CMD node -e "fetch('http://127.0.0.1:3000/').then(r=>process.exit(r.status<500?0:1)).catch(()=>process.exit(1))"
CMD ["npm", "run", "start"]
