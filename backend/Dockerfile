# Backend FarmaStock para Render (Docker). Render no tiene runtime nativo de Java.
# ---- Etapa 1: compilar el .jar con el Maven Wrapper ----
FROM eclipse-temurin:21-jdk AS build
WORKDIR /workspace
COPY mvnw pom.xml ./
COPY .mvn .mvn
# mvnw puede llegar con saltos de línea CRLF desde Windows: se corrigen antes de ejecutarlo.
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw && ./mvnw -B -q dependency:go-offline
COPY src src
RUN ./mvnw -B -DskipTests package && cp target/*.jar app.jar

# ---- Etapa 2: imagen liviana solo con el JRE ----
FROM eclipse-temurin:21-jre
WORKDIR /app
RUN useradd --system --create-home farmastock && mkdir -p /app/archivos/comprobantes && chown -R farmastock /app
COPY --from=build /workspace/app.jar app.jar
USER farmastock
# Render Free = 512 MB de RAM: la JVM usa como máximo el 75 % para no ser reiniciada por OOM.
ENV JAVA_OPTS="-XX:MaxRAMPercentage=75.0 -XX:+UseSerialGC -Xss512k -XX:TieredStopAtLevel=1 -Djava.security.egd=file:/dev/./urandom" \
    FARMASTOCK_COMPROBANTES_DIR=/app/archivos/comprobantes
# Render define PORT (10000 por defecto); application.yml lo lee con server.port=${PORT:...}.
EXPOSE 10000
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar app.jar"]
