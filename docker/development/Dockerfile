# =========================================
# Nuxt development image (pnpm)
# =========================================
ARG NODE_VERSION=24-alpine

FROM node:${NODE_VERSION}

ENV NODE_ENV=development \
    PNPM_HOME="/pnpm" \
    PATH="/pnpm:$PATH"

RUN corepack enable

WORKDIR /app

COPY package.json pnpm-lock.yaml ./

RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile

COPY . .

RUN pnpm exec nuxi prepare

RUN chown -R node:node /app

USER node

EXPOSE 9020

CMD ["pnpm", "run", "dev"]
