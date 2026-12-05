# syntax=docker/dockerfile:1.7
# Vora Labs — production image (Next.js standalone output + Prisma migrations on start).
#
#   docker build -t voradev .
#   docker compose up -d --build        # app + PostgreSQL (see docker-compose.yml)
#
# Node 24 ships npm 11, the same major that generated package-lock.json (npm 10 resolves peer deps differently and `npm ci` rejects the lock).
ARG NODE_VERSION=24

# ── base ──────────────────────────────────────────────────────────────────────
FROM node:${NODE_VERSION}-bookworm-slim AS base
ENV NEXT_TELEMETRY_DISABLED=1
# Prisma's query engine needs OpenSSL.
RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl ca-certificates \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /app

# ── deps: full install (dev deps are needed for the build) ───────────────────
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

# ── builder ───────────────────────────────────────────────────────────────────
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Public values that Next.js inlines at build time.
ARG NEXT_PUBLIC_SITE_URL=http://localhost:3000
ARG NEXT_PUBLIC_WHATSAPP_NUMBER=
ARG NEXT_PUBLIC_CONTACT_EMAIL=
# Cloudflare Turnstile site key (public by design). The secret key is runtime-only and never enters the image.
ARG NEXT_PUBLIC_TURNSTILE_SITE_KEY=
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_WHATSAPP_NUMBER=$NEXT_PUBLIC_WHATSAPP_NUMBER \
    NEXT_PUBLIC_CONTACT_EMAIL=$NEXT_PUBLIC_CONTACT_EMAIL \
    NEXT_PUBLIC_TURNSTILE_SITE_KEY=$NEXT_PUBLIC_TURNSTILE_SITE_KEY
# Placeholder only so `prisma generate` can parse the schema; nothing connects to it during the build.
ENV DATABASE_URL="postgresql://build:build@localhost:5432/build?schema=public"
# Keep the build lean so it also fits small CI runners / Docker Desktop VMs.
ENV NEXT_BUILD_CPUS=1 NODE_OPTIONS=--max-old-space-size=2560
RUN npx prisma generate && npx next build

# ── tools: builder + dev deps, used for one-off jobs (seed) ──────────────────
FROM builder AS tools
CMD ["npm", "run", "db:seed"]

# ── runner: small, non-root ───────────────────────────────────────────────────
FROM base AS runner
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    STORAGE_LOCAL_DIR=/app/storage

# Prisma CLI (global) is only used to apply migrations at start-up.
RUN npm install -g prisma@6.19.3 --ignore-scripts=false \
 && groupadd --system --gid 1001 nodejs \
 && useradd --system --uid 1001 --gid nodejs --home /app nextjs \
 && mkdir -p /app/storage \
 && chown -R nextjs:nodejs /app

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma
COPY --chown=nextjs:nodejs docker/entrypoint.sh ./entrypoint.sh
RUN chmod +x ./entrypoint.sh

USER nextjs
EXPOSE 3000
VOLUME ["/app/storage"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

ENTRYPOINT ["./entrypoint.sh"]
CMD ["node", "server.js"]
