FROM node:22-alpine
WORKDIR /app
COPY web/package*.json web/
COPY server/package*.json server/
RUN cd web && npm ci && cd ../server && npm ci
COPY web web
COPY server server
ARG VITE_API_URL=""
RUN cd web && npm run build
ENV NODE_ENV=production
WORKDIR /app/server
CMD ["npm", "start"]
