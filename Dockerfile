FROM node:18-alpine AS builder

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM node:18-alpine

WORKDIR /usr/src/app

COPY --from=builder /usr/src/app/package*.json ./
RUN npm install --only=production

COPY --from=builder /usr/src/app/dist ./dist
# Copy public folder for Dashboard
COPY --from=builder /usr/src/app/public ./public 
# Copy service account and scripts if needed
COPY --from=builder /usr/src/app/service-account.json ./service-account.json

EXPOSE 3000

CMD ["npm", "start"]
