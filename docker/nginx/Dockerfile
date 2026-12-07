FROM node:24-alpine AS frontend

WORKDIR /workspace/frontend

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

FROM nginx:1.27-alpine

COPY docker/nginx/ngnix.conf /etc/nginx/nginx.conf
COPY docker/nginx/conf.d/relais.conf /etc/nginx/conf.d/default.conf
COPY --from=frontend /workspace/frontend/dist /var/www/frontend/dist
