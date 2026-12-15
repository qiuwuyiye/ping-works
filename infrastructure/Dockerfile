FROM node:22-alpine AS site
WORKDIR /build
COPY projects.json ./
COPY website/build.mjs website/landscape.mjs ./website/
COPY website/src/ ./website/src/
ARG PORTAL_MODE=""
RUN node website/build.mjs "$PORTAL_MODE" && \
    if [ "$PORTAL_MODE" = "--tunnel" ]; then mv website/.tunnel website/dist; fi

FROM caddy:2-alpine
COPY infrastructure/Caddyfile /etc/caddy/Caddyfile
COPY --from=site /build/website/dist/ /srv/portal/
