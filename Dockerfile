FROM node:24-alpine AS check

WORKDIR /app
COPY package.json README.md GUIDE.md index.html LICENSE ./
COPY tests/portfolio.test.mjs tests/
COPY scripts/serve.mjs scripts/
COPY assets/ assets/
RUN node --check scripts/serve.mjs && npm test

FROM node:24-alpine
WORKDIR /app
ENV HOST=0.0.0.0 PORT=4173

# Keep the CV source and the test inputs out of the web server.
COPY --from=check /app/index.html /app/LICENSE ./
COPY --from=check /app/scripts/ scripts/
COPY --from=check /app/assets/css/ assets/css/
COPY --from=check /app/assets/fonts/ assets/fonts/
COPY --from=check /app/assets/images/ assets/images/
COPY --from=check /app/assets/js/ assets/js/
COPY --from=check /app/assets/docs/CV.pdf assets/docs/

USER node
EXPOSE 4173
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q --spider "http://127.0.0.1:${PORT}/" || exit 1

CMD ["node", "scripts/serve.mjs"]
