# Stage 1: Build multi-module packages
FROM maven:3.9.6-eclipse-temurin-21 AS build
WORKDIR /app

# Copy POM files
COPY pom.xml .
COPY skillforge-core/pom.xml skillforge-core/
COPY skillforge-auth/pom.xml skillforge-auth/
COPY skillforge-course/pom.xml skillforge-course/
COPY skillforge-assessment/pom.xml skillforge-assessment/
COPY skillforge-ai/pom.xml skillforge-ai/
COPY skillforge-social/pom.xml skillforge-social/
COPY skillforge-bootstrap/pom.xml skillforge-bootstrap/

# Copy source codes
COPY skillforge-core/src skillforge-core/src/
COPY skillforge-auth/src skillforge-auth/src/
COPY skillforge-course/src skillforge-course/src/
COPY skillforge-assessment/src skillforge-assessment/src/
COPY skillforge-ai/src skillforge-ai/src/
COPY skillforge-social/src skillforge-social/src/
COPY skillforge-bootstrap/src skillforge-bootstrap/src/

# Compile and package executable jar
RUN mvn clean package -DskipTests

# Stage 2: Runtime image
FROM eclipse-temurin:21-jre-jammy
WORKDIR /app
COPY --from=build /app/skillforge-bootstrap/target/skillforge-bootstrap-0.0.1-SNAPSHOT.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
