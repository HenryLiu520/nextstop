FROM node:22-alpine AS build
WORKDIR /app/mobile

COPY mobile/package.json mobile/package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY mobile/index.html mobile/vite.config.js ./
COPY mobile/src ./src
COPY product/demo/index.html product/demo/personal-state.js /app/product/demo/
RUN npm run build

FROM nginx:1.27-alpine
COPY mobile/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/mobile/dist /usr/share/nginx/html
EXPOSE 80
