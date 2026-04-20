# Backend-Frontend Integration

## 1. CORS Configuration

The Spring Boot backend and Angular dev server run on different ports:
- Backend: `http://localhost:8080`
- Angular dev server: `http://localhost:4200`

### Development: Angular Proxy

Use Angular CLI proxy to avoid CORS during development:

**`reservation-web/proxy.conf.json`**:
```json
{
  "/api": {
    "target": "http://localhost:8080",
    "secure": false,
    "changeOrigin": true
  }
}
```

Angular services call `/api/...` (relative URL). The dev server proxies to `:8080`.

Configure in `angular.json` → `serve` → `options`:
```json
"proxyConfig": "proxy.conf.json"
```

### Production: WebConfig

For production (or when not using proxy), add a CORS configuration bean:

```java
@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
            .allowedOrigins("http://localhost:4200")
            .allowedMethods("GET", "POST", "DELETE")
            .allowedHeaders("*");
    }
}
```

**Note**: In a containerized deployment, the Angular build is served as static files by the backend or a reverse proxy — CORS is not needed.

---

## 2. Date Serialization

### Problem
Existing entities use `java.util.Date`. REST API should use ISO-8601 strings.

### Solution
Configure Jackson in `application.yml`:
```yaml
spring:
  jackson:
    serialization:
      write-dates-as-timestamps: false
    date-format: "yyyy-MM-dd"
```

DTO records use `java.time.LocalDate` for date fields. Conversion between `java.util.Date` (entity) and `LocalDate` (DTO) happens in the `Response.from()` and controller methods:

```java
// Date → LocalDate
private static LocalDate toLocalDate(Date date) {
    return date.toInstant().atZone(ZoneId.systemDefault()).toLocalDate();
}

// LocalDate → Date
private static Date toDate(LocalDate localDate) {
    return Date.from(localDate.atStartOfDay(ZoneId.systemDefault()).toInstant());
}
```

### Angular Side
Angular Material datepicker produces `Date` objects. Before sending to API, convert to ISO string:
```typescript
const isoDate = this.datePipe.transform(dateValue, 'yyyy-MM-dd');
```

Or use `date.toISOString().substring(0, 10)` for the date-only portion.

---

## 3. New Backend Dependencies

Add to existing `pom.xml`:

```xml
<!-- REST API -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
</dependency>

<!-- Bean Validation (included transitively, but explicit for clarity) -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-validation</artifactId>
</dependency>

<!-- OpenAPI Documentation -->
<dependency>
    <groupId>org.springdoc</groupId>
    <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
    <version>2.3.0</version>
</dependency>
```

### `spring-boot-starter-web`
Currently absent — the app has no web server. Adding this enables:
- Embedded Tomcat
- `@RestController`, `@RequestMapping`, `@RequestBody`, `@PathVariable`
- Jackson JSON serialization (already a dependency but unused)
- `@ControllerAdvice` for global exception handling

### Headless Mode
The existing `Application.java` sets `headless=false` for Swing. For the web version, this must be changed to `headless=true` (or removed), and the Swing `MainMenuController.prepareAndOpenFrame()` call must be disabled.

**Implementation approach**: Add a Spring profile `web` that:
1. Sets `spring.main.headless=true` (in `application-web.yml`)
2. Excludes the Swing UI `@Controller` beans via `@ConditionalOnProperty` or `@Profile("!web")`
3. The REST controllers are active by default (no profile guard needed)

This allows both modes to coexist during development:
- `./mvnw spring-boot:run` → Swing mode (default, backward compatible)
- `./mvnw spring-boot:run -Dspring-boot.run.profiles=web` → REST API mode

---

## 4. OpenAPI / Swagger UI

With `springdoc-openapi-starter-webmvc-ui`, the following endpoints are auto-generated:
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`

Controller annotations (`@Operation`, `@ApiResponse`) are optional — springdoc generates docs from `@RequestMapping`, `@RequestBody`, and `@Valid` annotations automatically.

Configuration in `application.yml`:
```yaml
springdoc:
  api-docs:
    path: /v3/api-docs
  swagger-ui:
    path: /swagger-ui.html
```

---

## 5. Development Workflow

### Starting Backend
```bash
./mvnw spring-boot:run -Dspring-boot.run.profiles=web
```

### Starting Frontend
```bash
cd reservation-web
npm start   # alias for ng serve --proxy-config proxy.conf.json
```

### Access Points
| Service | URL |
|---------|-----|
| Angular app | http://localhost:4200 |
| API endpoints | http://localhost:4200/api/* (proxied) |
| Swagger UI | http://localhost:8080/swagger-ui.html |
| H2 Console | http://localhost:8080/h2-console |

---

## 6. Docker Compose Extension

Add Angular frontend service to existing `docker-compose.yml`:

```yaml
services:
  # ... existing db service ...
  
  backend:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "8080:8080"
    environment:
      SPRING_PROFILES_ACTIVE: web
    depends_on:
      - db
  
  frontend:
    build:
      context: ./reservation-web
      dockerfile: Dockerfile
    ports:
      - "4200:80"
    depends_on:
      - backend
```

Angular Dockerfile uses multi-stage build: `node:20` for build → `nginx:alpine` for serving, with nginx proxy config for `/api` → backend.

---

## 7. Angular CLI Project Initialization

```bash
ng new reservation-web --style=scss --routing --ssr=false --skip-git
cd reservation-web
ng add @angular/material    # Select custom theme, typography: yes, animations: yes
```

Key `tsconfig.json` settings:
```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

---

## 8. Validation Strategy

### Dual Validation (REQ-052)

Validation runs in TWO places:

1. **Angular Reactive Forms** (client-side, UX only):
   - `Validators.required` for mandatory fields
   - `Validators.minLength(11)`, `Validators.maxLength(11)` for PESEL
   - `Validators.min(1)` for numeric fields > 0
   - Custom cross-field validator for `fromDate < toDate` on reservation form
   - Provides instant feedback without server round-trip

2. **Spring Bean Validation** (server-side, authoritative):
   - `@NotBlank`, `@NotNull`, `@Min`, `@Max`, `@Size` on request DTOs
   - Custom `@ValidDateRange` annotation for reservation date cross-check
   - `MethodArgumentNotValidException` → `GlobalExceptionHandler` → 400 response
   - This is the source of truth — Angular validation is UX convenience only

### Validation Message Mapping

The existing `ConstMessagesEN.ValidationMessages` constants should be mirrored as Angular validation messages:

| Java Constant | Angular Template Message |
|--------------|--------------------------|
| `REQUIRED_DATA_NOT_FILLED_OR_BAD_DATA` | "This field is required" (per-field) |
| `PESEL_LENGTH_INCORRECT` | "PESEL must be exactly 11 characters" |
| `DATE_FROM_MUST_BE_EARLIER_THAN_TO_DATE` | "From date must be earlier than to date" |

---

## 9. Known Integration Risks

| Risk | Severity | Mitigation |
|------|----------|-----------|
| `java.util.Date` ↔ `LocalDate` conversion edge cases (timezone) | MEDIUM | Use `ZoneId.systemDefault()` consistently; document that all dates are date-only (no time component) |
| Composite key DELETE for RoomXReservation via request body | LOW | Non-standard REST but pragmatic; document clearly in OpenAPI |
| Swing and web profiles running simultaneously | LOW | Profile isolation; Swing beans excluded in `web` profile |
| `RoomXReservationValidator` bug (checks reservation twice, skips room) | LOW | Fix in backend task: add `room != null` check |
| JPQL report queries return `Object[][]` with magic indices | MEDIUM | Existing DTOs handle mapping; validate indices match column order in tests |
