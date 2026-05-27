FROM node:20-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src
COPY uploads/.gitkeep ./uploads/.gitkeep
RUN mkdir -p data

EXPOSE 5000

CMD ["node", "src/server.js"]
