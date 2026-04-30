FROM node:18-alpine as builder

WORKDIR /frontend

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build


FROM nginx:1.25.2-alpine-slim

COPY --from=builder /frontend/dist /usr/share/nginx/html

EXPOSE 80

CMD["nginx", "-g", "daemon off;"]



