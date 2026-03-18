FROM node:lts-alpine AS build

# Cài công cụ build (nhiều gói Node cần có)
RUN apk add --no-cache python3 make g++

WORKDIR /app

# Copy package.json trước để cache layer npm install
COPY package*.json ./

# Cài dependencies
RUN npm install 

# Copy toàn bộ source code sau khi npm install thành công
COPY . .

# Build frontend
RUN npm run build

# Production image
FROM nginx:latest AS prod

COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["/usr/sbin/nginx", "-g", "daemon off;"]
