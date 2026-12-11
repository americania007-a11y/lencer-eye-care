# ---- build ----
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /src
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B -DskipTests package && cp target/lencer-eye-care-*.jar /src/app.jar

# ---- run ----
FROM eclipse-temurin:17-jre
WORKDIR /app
RUN useradd -r -u 1001 lencer && mkdir -p /app/data /app/uploads && chown -R lencer /app
COPY --from=build /src/app.jar /app/app.jar
USER lencer
# server.port=${PORT:8080} in application.properties; Render sets PORT for you.
ENV PORT=8080 JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75"
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
