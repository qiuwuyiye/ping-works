FROM node:22-alpine AS site
WORKDIR /build
COPY projects.json ./
COPY website/build.mjs website/landscape.mjs ./website/
COPY website/src/ ./website/src/
RUN node website/build.mjs

FROM caddy:2-alpine
COPY infrastructure/Caddyfile /etc/caddy/Caddyfile
COPY --from=site /build/website/dist/ /srv/portal/
