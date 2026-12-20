FROM node:20-alpine
USER node
WORKDIR /app
COPY --chown=node:node package.json ./
COPY --chown=node:node bin ./bin
COPY --chown=node:node src ./src
ENTRYPOINT ["node", "/app/bin/cli.js", "mcp"]
