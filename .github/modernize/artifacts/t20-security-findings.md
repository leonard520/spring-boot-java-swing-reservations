# t20 — Security Findings Detail

## SEC-01 — H2 Database Console Enabled [HIGH]

**Category**: Endpoint Access  
**Severity**: HIGH  
**Evidence**: `src/main/resources/application.yml` line 8 — `h2.console.enabled: true`  
**Endpoint**: `http://localhost:8080/h2-console`

**Description**: The H2 in-memory database console is enabled in the base `application.yml` profile. Since there is no Spring Security on the classpath, the console is accessible to anyone who can reach the server. This provides:
- Full SQL query execution against the live database
- Ability to read, modify, or delete all data (including PII: PESEL numbers, email, phone)
- Schema inspection and metadata access

**Risk**: An attacker with network access can exfiltrate or destroy all data.

**Remediation** (backend):
- Move `h2.console.enabled: true` to a dev-only profile (e.g., `application-dev.yml`)
- Or set `h2.console.enabled: false` in `application-web.yml` to explicitly disable it in web mode
- When Spring Security is eventually added, restrict `/h2-console/**` to authenticated admins

---

## SEC-02 — CORS Configuration Issues [MEDIUM]

**Category**: CORS  
**Severity**: MEDIUM  
**Evidence**: `src/main/java/com/danielmichalski/reservations/web/config/WebConfig.java` lines 14–17

**Issues**:

1. **Hardcoded origin**: `allowedOrigins("http://localhost:4200")` — works for local dev only. In production/staging, the Angular app may be served from a different origin. Needs environment-based configuration (e.g., `@Value` from properties).

2. **Missing PUT method**: `allowedMethods("GET", "POST", "DELETE")` — if PUT or PATCH endpoints are ever added, they will be silently blocked by CORS. Should include all methods the API may use.

3. **Overly permissive headers**: `allowedHeaders("*")` allows any custom header. Should be restricted to `Content-Type`, `Accept`, and any other actually-needed headers.

**Note**: Per the architect's integration doc, in containerized deployment Angular is served by the backend or a reverse proxy, making CORS moot. The CORS config is dev-only infrastructure — but it should still be correct and configurable.

**Remediation** (backend):
- Externalize allowed origin to `application-web.yml`: `cors.allowed-origins=http://localhost:4200`
- Use `@Value("${cors.allowed-origins}")` in `WebConfig`
- Add `"PUT"` to allowed methods for future extensibility
- Restrict `allowedHeaders` to `"Content-Type", "Accept"`

---

## SEC-03 — PII Exposure in Bulk Listing [MEDIUM]

**Category**: Data Protection  
**Severity**: MEDIUM  
**Evidence**: `src/main/java/com/danielmichalski/reservations/web/client/ClientResponse.java` lines 6–14

**Description**: `GET /api/clients` returns all client records including:
- `pesel` — Polish national identification number (equivalent to SSN — highly sensitive)
- `email` — personal email address
- `phoneNumber` — personal phone number

All fields are returned in every response, including the bulk listing endpoint with no pagination.

**Risk**: Anyone with network access to the API can harvest all customer PII in a single request.

**Note**: Per the constitution, authentication is OUT OF SCOPE for this rewrite (functional parity with the Swing desktop app). This is an **acknowledged risk** that should be addressed when auth is added in the future. The finding is documented here so it is not forgotten.

**Future remediation** (backend):
- Add authentication (Spring Security) to protect the API
- Consider field-level authorization or separate list vs. detail DTOs (list DTO without PESEL)
- Add pagination to prevent bulk data harvesting

---

## SEC-04 — Swagger UI / OpenAPI Docs Exposed [MEDIUM]

**Category**: Endpoint Access  
**Severity**: MEDIUM  
**Evidence**: `src/main/resources/application.yml` lines 23–27

**Description**: The springdoc endpoints are enabled:
- `/swagger-ui.html` — interactive API explorer
- `/v3/api-docs` — full OpenAPI schema (JSON)

These expose the complete API surface, including all endpoints, request/response models, and validation constraints. Useful for development but provides a full reconnaissance map for attackers in production.

**Remediation** (backend):
- Disable in production: `springdoc.api-docs.enabled: false` and `springdoc.swagger-ui.enabled: false` in production profile
- Or restrict via Spring Security when auth is added

---

## SEC-05 — Missing @Size on ReservationStatusRequest.status [LOW]

**Category**: Input Validation  
**Severity**: LOW  
**Evidence**: `src/main/java/com/danielmichalski/reservations/web/reservation/ReservationStatusRequest.java` line 7

**Description**: `status` field has `@NotBlank` but no `@Size` constraint. A client could submit an arbitrarily long string (megabytes of text). The database column likely has a length limit that would cause a `DataIntegrityViolationException`, but it's better to fail fast at the validation layer.

**Remediation** (backend): Add `@Size(max = 100)` (or whatever matches the DB column definition).

---

## SEC-06 — Missing @Email on ClientRequest.email [LOW]

**Category**: Input Validation  
**Severity**: LOW  
**Evidence**: `src/main/java/com/danielmichalski/reservations/web/client/ClientRequest.java` line 12

**Description**: `email` field has `@NotBlank @Size(max = 30)` but no `@Email` format validation. Any non-blank string up to 30 chars is accepted as an email. This matches the legacy Swing behavior (which had no format validation), so it's functional parity — but adding `@Email` would improve data quality.

**Remediation** (backend): Add `@Email` annotation to the `email` field.

---

## SEC-07 — No Catch-All Exception Handler [LOW]

**Category**: Error Handling  
**Severity**: LOW  
**Evidence**: `src/main/java/com/danielmichalski/reservations/web/exception/GlobalExceptionHandler.java`

**Description**: The handler covers 3 exception types:
- `MethodArgumentNotValidException` → 400
- `EntityNotFoundException` → 404
- `DataIntegrityViolationException` → 409

Other exceptions (e.g., `HttpMessageNotReadableException` for malformed JSON, `TypeMismatchException` for invalid path variables, generic `RuntimeException`) fall through to Spring Boot's default error controller. In dev mode, the default handler may include `trace` (full stack trace) in the JSON response body.

**Positive note**: The existing handlers are well-implemented — they return structured, generic messages without leaking internal details. The `DataIntegrityViolationException` handler specifically avoids exposing SQL constraint names.

**Remediation** (backend): Add a catch-all `@ExceptionHandler(Exception.class)` that returns a generic 500 response without a stack trace. Or set `server.error.include-stacktrace=never` in `application-web.yml`.

---

## SEC-08 — No CSRF Protection [INFO]

**Category**: CSRF  
**Severity**: INFO (not actionable for this rewrite)  
**Evidence**: No `spring-boot-starter-security` in `pom.xml`

**Description**: Without Spring Security on the classpath, there is no CSRF filter active. All state-changing endpoints (POST, DELETE) accept requests without a CSRF token.

**Practical risk**: LOW for this specific setup because:
- The API uses JSON (`Content-Type: application/json`), not form submissions
- There is no cookie-based session or authentication — no ambient credentials to exploit
- CSRF attacks rely on the browser automatically attaching credentials (cookies); without cookies, CSRF is inert

**Note**: When authentication is added in the future, CSRF protection should be enabled (or the API should use stateless token auth like JWT in `Authorization` header, which is immune to CSRF).

---

## SEC-09 — SQL Injection Review [INFO — PASS]

**Category**: SQL Injection  
**Severity**: INFO  
**Evidence**: All 3 `@Query` annotations in repositories; all controller-to-repository calls

**Assessment**: SAFE. All database access uses:
- Spring Data JPA derived queries (`findById`, `findAll`, `save`, `deleteById`, `existsById`) — fully parameterized
- JPQL `@Query` annotations with no parameter interpolation — `ClientRepository.java:11`, `RoomStatusRepository.java:11`, `PaymentMethodRepository.java:11`
- No `nativeQuery=true`, no `createNativeQuery`, no string concatenation in query building

---

## Angular Frontend Security Review [INFO — PASS]

**Evidence**: Searched all `.ts` and `.html` files in `reservation-web/src/`

**Assessment**: SAFE.
- No `innerHTML` bindings, no `[innerHTML]` in templates
- No `DomSanitizer` or `bypassSecurityTrust*` usage
- Angular's built-in XSS protection (auto-escaping in template interpolation) is intact
- Error interceptor shows generic user-friendly messages, not raw server errors
- TypeScript strict mode enabled — reduces risk of type confusion bugs
- No `eval()`, no dynamic script injection
