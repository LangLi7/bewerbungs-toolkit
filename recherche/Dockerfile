# syntax=docker/dockerfile:1
FROM node:22-alpine

WORKDIR /app
ENV NODE_ENV=production

# The entries file is not baked into the image. Compose mounts recherche/rav_entries.json
# read-only into /app; copy rav_entries.example.json to rav_entries.json first.
COPY rav_entries_server.mjs ./

USER node
EXPOSE 8765

CMD ["node", "rav_entries_server.mjs"]
