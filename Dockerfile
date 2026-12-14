FROM node:24-alpine

WORKDIR /app
ENV HOST=0.0.0.0 PORT=4173

COPY scripts/serve.mjs scripts/
COPY index.html LICENSE ./
COPY assets/ assets/

USER node
EXPOSE 4173
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q --spider "http://127.0.0.1:${PORT}/" || exit 1

CMD ["node", "scripts/serve.mjs"]
