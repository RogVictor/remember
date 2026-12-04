FROM node:22-alpine AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build
RUN mkdir -p /app/migrations

FROM node:22-alpine AS prod-deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN apk upgrade --no-cache && apk add --no-cache libc6-compat font-dejavu
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/app ./app
COPY --from=builder /app/collections ./collections
COPY --from=builder /app/globals ./globals
COPY --from=builder /app/src ./src
COPY --from=builder /app/public ./public
COPY --from=builder /app/media ./media
COPY --from=builder /app/next.config.ts ./next.config.ts
COPY --from=builder /app/payload.config.ts ./payload.config.ts
COPY --from=builder /app/scripts/payload-cli-loader.mjs ./scripts/payload-cli-loader.mjs
COPY --from=builder /app/scripts/content-v4 ./scripts/content-v4
COPY --from=builder /app/scripts/about ./scripts/about
COPY --from=builder /app/scripts/info ./scripts/info
COPY --from=builder /app/scripts/prices ./scripts/prices
COPY --from=builder /app/scripts/products ./scripts/products
COPY --from=builder /app/scripts/funeral ./scripts/funeral
COPY --from=builder /app/content-import/RitualGroup24-V4-final ./content-import/RitualGroup24-V4-final
COPY --from=builder /app/scripts/telegram-check.mjs ./scripts/telegram-check.mjs
COPY --from=builder /app/migrations ./migrations
COPY --from=builder /app/tsconfig.json ./tsconfig.json
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/package-lock.json ./package-lock.json
RUN mkdir -p /app/migrations /app/media && chown -R node:node /app/media
RUN mkdir -p /app/.next/cache/images && chown node:node /app/.next/cache/images && chmod 700 /app/.next/cache/images
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=90s --retries=3 CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]
CMD ["sh", "-c", "case \"$PAYLOAD_SECRET\" in \"\"|replace-*) echo 'ERROR: set a unique PAYLOAD_SECRET in .env before starting production.' >&2; exit 1 ;; esac; if [ \"${#PAYLOAD_SECRET}\" -lt 32 ]; then echo 'ERROR: PAYLOAD_SECRET must be at least 32 characters.' >&2; exit 1; fi; exec node node_modules/next/dist/bin/next start --hostname 0.0.0.0"]
