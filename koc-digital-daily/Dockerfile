# Build stage - React uygulamasını build eder
FROM node:18-alpine as build

# Çalışma klasörünü ayarla
WORKDIR /app

# Package dosyalarını kopyala
COPY package*.json ./

# Bağımlılıkları yükle
RUN npm ci --only=production

# Kaynak kodunu kopyala  
COPY . .

# React uygulamasını build et
RUN npm run build

# Production stage - Nginx ile serve et
FROM nginx:alpine

# Build edilen dosyaları nginx klasörüne kopyala
COPY --from=build /app/build /usr/share/nginx/html

# Port 80'i aç
EXPOSE 80

# Nginx'i başlat
CMD ["nginx", "-g", "daemon off;"]