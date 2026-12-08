FROM node:22-alpine

WORKDIR /app
COPY package.json ./
COPY backend ./backend
COPY docs ./docs

ENV NODE_ENV=production
ENV PORT=8080
ENV HOST=0.0.0.0

EXPOSE 8080
CMD ["node", "backend/src/server.mjs"]
