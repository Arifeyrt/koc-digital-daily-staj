# Multi-stage build için Maven image kullan
FROM maven:3.9.4-eclipse-temurin-17 AS build

# Working directory ayarla
WORKDIR /app

# Önce pom.xml'i kopyala (dependency cache için)
COPY pom.xml .

# Dependencies'leri indir (cache layer)
RUN mvn dependency:go-offline -B

# Source kodunu kopyala
COPY src ./src

# Application'ı build et (tests'leri skip et - hızlı build için)
RUN mvn clean package -DskipTests

# Runtime stage - daha küçük JRE image
FROM eclipse-temurin:17-jre-alpine

# Working directory
WORKDIR /app

# Non-root user oluştur (güvenlik için)
RUN addgroup -g 1001 -S appgroup && \
    adduser -u 1001 -S appuser -G appgroup

# JAR dosyasını build stage'den kopyala
COPY --from=build /app/target/*.jar app.jar

# Ownership değiştir
RUN chown appuser:appgroup app.jar

# Non-root user'a geç
USER appuser

# Port expose et
EXPOSE 8080

# Health check ekle
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:8080/actuator/health || exit 1

# Application'ı çalıştır
ENTRYPOINT ["java", \
    "-XX:+UseContainerSupport", \
    "-XX:MaxRAMPercentage=75.0", \
    "-Djava.security.egd=file:/dev/./urandom", \
    "-jar", \
    "app.jar"]