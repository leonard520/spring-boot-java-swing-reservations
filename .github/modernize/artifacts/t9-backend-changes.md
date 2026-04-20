# t9 — Backend Scaffold Changes

## Modified Files

### pom.xml
- Added `springdoc.version` property (`2.3.0`)
- Added `spring-boot-starter-web` dependency (embedded Tomcat, REST support)
- Added `spring-boot-starter-validation` dependency (Bean Validation / `@Valid`)
- Added `springdoc-openapi-starter-webmvc-ui` dependency (Swagger UI + OpenAPI)

### src/main/resources/application.yml
- Added `spring.jackson.serialization.write-dates-as-timestamps: false`
- Added `spring.jackson.date-format: "yyyy-MM-dd"` for ISO date serialization
- Added `springdoc.api-docs.path` and `springdoc.swagger-ui.path` config

### src/main/java/.../Application.java
- Conditional startup: detects `web` profile from system properties, env vars, and CLI args
- Web profile → `headless(true)`, no Swing UI
- Default (no profile) → `headless(false)`, launches Swing UI (backward compatible)

## New Files

### src/main/resources/application-web.yml
- Sets `spring.main.web-application-type: servlet` for the `web` profile

### src/main/java/.../web/config/WebConfig.java
- `@Configuration` + `@Profile("web")` + `WebMvcConfigurer`
- CORS: allows `http://localhost:4200` on `/api/**` for GET, POST, DELETE

### src/main/java/.../web/config/JacksonConfig.java
- `@Configuration` + `@Profile("web")`
- Registers `JavaTimeModule` for `java.time.*` serialization
- Disables timestamp mode

### src/main/java/.../web/config/DateConverter.java
- Static utility: `toLocalDate(Date)` and `toDate(LocalDate)`
- Null-safe, uses `ZoneId.systemDefault()`

### src/main/java/.../web/exception/GlobalExceptionHandler.java
- `@RestControllerAdvice` — active in all profiles (REST controllers only fire in web mode)
- `MethodArgumentNotValidException` → 400 with field-level errors array
- `EntityNotFoundException` → 404
- `DataIntegrityViolationException` → 409 (FK conflicts, unique violations)

## Package Structure
```
com.danielmichalski.reservations.web.config/
    WebConfig.java
    JacksonConfig.java
    DateConverter.java
com.danielmichalski.reservations.web.exception/
    GlobalExceptionHandler.java
```

## Usage
```bash
# Swing mode (unchanged, backward compatible)
./mvnw spring-boot:run

# REST API mode
./mvnw spring-boot:run -Dspring-boot.run.profiles=web
# Then: http://localhost:8080/swagger-ui.html
```

## Build Verification
- `mvn clean compile` → BUILD SUCCESS (197 source files, 0 errors)
