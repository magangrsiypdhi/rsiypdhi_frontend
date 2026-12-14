# # REACT ROUTER V8 SPA MODE DEFAULT DOCKERFILE
# FROM node:24-alpine AS development-dependencies-env
# COPY . /app
# WORKDIR /app
# RUN npm ci

# FROM node:24-alpine AS production-dependencies-env
# COPY ./package.json package-lock.json /app/
# WORKDIR /app
# RUN npm ci --omit=dev

# FROM node:24-alpine AS build-env
# COPY . /app/
# COPY --from=development-dependencies-env /app/node_modules /app/node_modules
# WORKDIR /app
# RUN npm run build

# FROM node:24-alpine
# COPY ./package.json package-lock.json /app/
# COPY --from=production-dependencies-env /app/node_modules /app/node_modules
# COPY --from=build-env /app/build /app/build
# WORKDIR /app
# CMD ["npm", "run", "start"]


# MODIFIED KAM 10 DES 2026 21.23
FROM node:24-alpine AS base
RUN corepack enable

FROM base AS development-dependencies-env
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

FROM base AS production-dependencies-env
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --prod --frozen-lockfile

FROM base AS build-env
WORKDIR /app

# Build arguments
ARG VITE_BACKEND_URL
ARG VITE_FRONTEND_URL
ARG VITE_HCAPTCHA_SITE_KEY
ARG VITE_LOGGER_ACTIVE

# Expose to Vite build process
ENV VITE_BACKEND_URL=${VITE_BACKEND_URL}
ENV VITE_FRONTEND_URL=${VITE_FRONTEND_URL}
ENV VITE_HCAPTCHA_SITE_KEY=${VITE_HCAPTCHA_SITE_KEY}
ENV VITE_LOGGER_ACTIVE=${VITE_LOGGER_ACTIVE}

COPY . .
COPY --from=development-dependencies-env /app/node_modules ./node_modules

RUN pnpm run build

FROM base AS production
WORKDIR /app

ENV NODE_ENV=production

COPY package.json pnpm-lock.yaml ./
COPY --from=production-dependencies-env /app/node_modules ./node_modules
COPY --from=build-env /app/build ./build

EXPOSE 3000

CMD ["pnpm", "run", "start"]
