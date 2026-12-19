# Stage 1: build the jar. Needs the JDK and Maven, which are not needed to run it.
FROM eclipse-temurin:17-jdk AS build
WORKDIR /build

# Dependencies first: this layer is cached and only downloaded again when pom.xml changes
COPY .mvn .mvn
COPY mvnw pom.xml ./
RUN chmod +x mvnw && ./mvnw -q dependency:go-offline

COPY src src
# Tests need their own MySQL, so they run outside the image build (./mvnw test)
RUN ./mvnw -q package -DskipTests

# Stage 2: run it. Only the Java runtime and the jar, so the image is much smaller.
FROM eclipse-temurin:17-jre
WORKDIR /app
RUN useradd --system --create-home mystore && mkdir uploads && chown mystore uploads
USER mystore
COPY --from=build /build/target/backend-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
