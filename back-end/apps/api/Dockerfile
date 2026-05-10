FROM node:20-alpine AS base
WORKDIR /app

COPY package.json ./
COPY apps/api/package.json ./apps/api/package.json
COPY packages/shared/package.json ./packages/shared/package.json

RUN npm install

COPY . .
WORKDIR /app/apps/api
RUN npx prisma generate

EXPOSE 3001
CMD ["npm", "run", "start"]
