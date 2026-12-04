# syntax=docker/dockerfile:1.7
# Lorosa'e Express (pnpm monorepo) — ONE image that holds the API, the customer site and the back-office.
# The compose file starts it three times with different commands. Build context = the cloned repo root.
#   cp Dockerfile <repo>/Dockerfile.demo   (done by README step 3)
#
# NEXT_PUBLIC_API_URL is inlined into the customer site at build time: it must be the PUBLIC https address of the API
# (the browser calls the API directly), e.g. https://travel1-api.vorakai.com.
ARG NODE_VERSION=24

FROM node:${NODE_VERSION}-bookworm-slim AS base
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH CI=true NEXT_TELEMETRY_DISABLED=1
# Corepack reads "packageManager" from package.json and fetches that exact pnpm version.
RUN corepack enable
WORKDIR /app

# 1) dependencies — only the manifests, so this layer is reused until a dependency changes
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY apps/customer/package.json apps/customer/
COPY apps/backoffice/package.json apps/backoffice/
COPY apps/conductor/package.json apps/conductor/
COPY packages/shared/package.json packages/shared/
RUN pnpm install --frozen-lockfile

# 2) build shared → API → customer → back-office (one after another to keep peak memory low)
FROM deps AS build
COPY . .
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV NODE_OPTIONS=--max-old-space-size=2560
RUN pnpm build:shared \
 && pnpm --filter @lorosae/api build \
 && pnpm --filter @lorosae/customer build \
 && pnpm --filter @lorosae/backoffice build

# 3) runtime — the built workspace as-is (simple and robust; the image is large, so prune old ones now and then).
# Only the Next.js build folders need to be writable (their runtime cache); everything else stays root-owned.
FROM build AS runtime
ENV NODE_ENV=production NODE_OPTIONS=
RUN chown -R node:node /app/apps/customer/.next /app/apps/backoffice/.next
USER node
EXPOSE 4000 3000 3001
CMD ["node", "apps/api/dist/main.js"]
