## [t9] Backend Scaffold: REST API Infrastructure
- Added spring-boot-starter-web, starter-validation, springdoc-openapi to pom.xml
- Architect blueprint (t5) was clear — followed API contracts and integration spec exactly
- Application.java profile detection: checked system props, env vars, and CLI args for "web" profile
- GlobalExceptionHandler covers the 3 error shapes from API contracts: 400 (validation), 404 (not found), 409 (constraint)
- DateConverter is a standalone utility — not a Spring bean, just static methods for entity Date ↔ DTO LocalDate
- JacksonConfig registers JavaTimeModule explicitly alongside yml config for belt-and-suspenders approach
- WebConfig CORS scoped to @Profile("web") so Swing mode has no web server overhead concern
- Build verified: clean compile SUCCESS with 197 source files
- Conventions consumed: (none)
- Convention touches: created=[], patched=[]

## [t11] Lookup Data Backend: 5 Controllers + DTOs + Tests

- Implemented Address, ReservationStatus, PaymentMethod, RoomStatus, RoomType controllers + DTOs
- All entities use Lombok @AllArgsConstructor — toEntity() works cleanly in request records
- BaseEntity has no setters for id — test setup requires reflection to set id for mock entities
- Added spring-boot-starter-test to pom.xml (was missing for any test support)
- Each controller follows identical pattern: constructor injection, findAll/findById/save/deleteById
- Records with validation annotations are clean — no need for separate mapper classes for these simple lookups
- 35 unit tests all pass with Mockito, no Spring context needed
- Conventions consumed: (none)
- Convention touches: created=[], patched=[]

## [t14] Room Backend: Controller, DTOs, Tests
- Room has FK to RoomStatus — controller needs both RoomRepository and RoomStatusRepository injected
- Unlike simple lookup entities, create() must resolve FK: fetch RoomStatus by ID before constructing RoomEntity
- Added extra test case (create_throwsWhenRoomStatusNotFound) beyond the t11 pattern to cover FK resolution failure
- RoomRequest has no toEntity() — entity construction requires resolved FK entity, not just the ID
- 8 tests total (vs 7 for simple lookups) due to FK validation test
- Full suite remains green: 59 tests, 0 failures
- Conventions consumed: (none)
- Convention touches: created=[], patched=[]

## [t17] Reservation + Rate + RoomXReservation + Reports Backend + Bug Fix
- Reservation has 3 FKs (status, payment, client) — controller requires 4 repos total; create() chains 3 FK lookups
- ReservationEntity constructor takes Date args, so controller uses DateConverter.toDate(request.fromDate()) pattern
- reservationDate is auto-set by controller to LocalDate.now(), not passed in the request per API contract
- RateEntity uses @AllArgsConstructor (Lombok) so direct constructor call works: new RateEntity(room, roomType, defaultRate)
- RoomXReservation has composite key (RoomXReservationPK) — no single-field ID, no GET /{id} endpoint
- RoomXReservation delete uses request body with composite key, not path variable
- RoomXReservationEntity.getRoomPrice() returns `long` (primitive) but field is Integer — need explicit cast in response DTO
- RoomXReservationResponse uses nested record types (RoomSummary, ReservationSummary) for embedded data
- BUG FIX: RoomXReservationValidator had duplicate `isNullValue(roomXReservation.getReservation())` — second check should be getRoom()
- Reports reuse existing service layer (ClientService, PaymentMethodService, RoomStatusService) with their report methods
- Report services convert Object[][] from raw JPQL queries to typed DTOs — web layer just wraps domain DTOs to response records
- Full suite: 92 tests, 0 failures (33 new: 10+9+8+6)
- Conventions consumed: (none)
- Convention touches: created=[], patched=[]

## [t21.1] Fix BUG-01 (ConflictingBeanDefinitionException) + BUG-02 (H2 reserved keyword)
- BUG-01 was deeper than just controller name conflicts — Swing `@Component` views also failed with HeadlessException in web mode
- Solution required three layers: `@Profile("!web")` on controllers, `@ComponentScan` excludeFilter on Application.java for entire `ui` package, and a new `SwingUiConfig` to re-enable UI scanning in desktop mode
- Test configs (`WebIntegrationTestConfig`, `WebTestApplication`) needed `SwingUiConfig.class` added to their excludeFilters to prevent it from reintroducing UI beans via its `@ComponentScan`
- `WebIntegrationTestConfig` also needed `WebTestApplication.class` excluded — duplicate `@EnableJpaRepositories` caused `BeanDefinitionOverrideException` for repository beans
- BUG-02 fix was straightforward: `@Column(name = "\"value\"")` on PaymentEntity.value
- All 118 tests pass, app starts cleanly on port 8080 with web profile
- Conventions consumed: (none)
- Convention touches: created=[], patched=[]

## [t20.1] Security Remediation: SEC-01 + SEC-02
- SEC-01: Added `spring.h2.console.enabled: false` to application-web.yml — straightforward override of base profile setting
- SEC-02: Externalized CORS origin via `@Value("${cors.allowed-origins}")` — added property to application-web.yml
- SEC-02: Added PUT to allowedMethods, restricted allowedHeaders from `*` to `Content-Type, Accept`
- The `Authorization` header mentioned in t20 findings was dropped — no auth exists yet, adding it would be premature
- Compile + all 92 tests pass after changes
- Conventions consumed: (none)
- Convention touches: created=[], patched=[]

## [t21.3] Fix BUG-02 — H2 reserved keyword on PaymentEntity.value column
- Quoting approaches all failed: `"value"` (lowercase), `"VALUE"` (uppercase), backtick quoting — H2 2.x rejects `VALUE` as a column even when quoted in `MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE`
- Root cause: `VALUE` is a hard reserved keyword in H2's SQL parser, quoting doesn't bypass it
- Fix: renamed column from `value` to `payment_value` in Liquibase schema, CSV data, and `@Column` annotation
- The synthesized context suggesting just changing case in `@Column` was wrong — verified empirically
- 118 tests pass, runtime verified: payments, reservations, and reports all return data
- Conventions consumed: (none)
- Convention touches: created=[], patched=[]

## [t23.1] Add fromDate < toDate cross-field validation to ReservationRequest (REQ-027)
- Used `@AssertTrue` on `isDateRangeValid()` method in the record — cleanest approach, no custom annotation needed
- Null-safe: returns true when either date is null (handled by `@NotNull` separately)
- GlobalExceptionHandler already handles `MethodArgumentNotValidException` → 400, so no changes needed there
- Added 3 unit tests using Jakarta Validator directly (fromDate > toDate, fromDate == toDate, valid range)
- Frontend: added `dateRangeValidator` as a cross-field FormGroup validator; error shows on toDate field when both touched
- All 13 ReservationControllerTest tests pass (10 existing + 3 new), `ng build` succeeds
- Conventions consumed: (none)
- Convention touches: created=[], patched=[]
