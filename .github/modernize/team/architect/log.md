## [t2] Analyze codebase architecture
- Codebase is a cleanly layered Spring Boot 3.2.2 + Swing desktop app with 158 Java classes
- 6 domain packages map 1:1 to bounded contexts; service layer is thin CRUD (no cross-service calls)
- Only one custom JPQL query exists (ClientRepository.getClientReservationsCount) — rest is Spring Data defaults
- UI-domain coupling is the primary migration concern: forms construct entities directly, table models use getter+index extraction, combo boxes hold full entity references
- Zero test coverage — no src/test/, no test dependencies in pom.xml
- No REST API exists — Swing controllers call services directly via Spring DI
- ReservationEntity uses java.util.Date with defensive copying (suggests historical data integrity issues)
- RoomXReservation has composite PK but no visible double-booking prevention logic
- Database has PostgreSQL triggers for address/client history tables — need to verify these still work with H2

## [t19] Architecture Review — verify implementation matches design
- All 12 controllers, 47 endpoints match the t5 API contract spec exactly
- All DTOs use records, request/response separation is consistent, embedded entities in responses
- Angular frontend: 12 feature modules, lazy-loaded routes, standalone components, Material UI — all match t5-architect-angular-architecture
- CORS, Spring profile "web", GlobalExceptionHandler, JacksonConfig all correctly implemented
- RoomXReservationRepository PK type mismatch confirmed (Long vs RoomXReservationPK) — no runtime impact since findById is never called for this entity
- Room entity correctly has NO roomType FK — relationship is indirect through Rate table (by design)
- New finding: ReservationRequest missing cross-field date validation (fromDate < toDate per REQ-027) — low severity
- Backend: 92 tests all green; Frontend: ng build clean (budget warning only)
- Conventions consumed: (none)
- Convention touches: created=[], patched=[]
- jcalendar 1.4 is only Swing-specific third-party dep (unmaintained); all other deps are current
- Conventions consumed: (none)
- Convention touches: created=[], patched=[]

## [t5] Design REST API + Angular architecture
- Designed 36 REST endpoints (14 GET, 11 POST, 11 DELETE) across 12 controllers covering all 11 entity CRUD + 3 reports
- Chose Angular Material for UI components — closest Swing analogue (mat-table ≈ JTable, MatDialog ≈ JDialog modal, mat-datepicker ≈ JDateChooser)
- Decided standalone components (no NgModules) — Angular 17 modern pattern, simpler imports
- Key design decision: dual Spring profiles (`default` = Swing, `web` = REST API) to allow coexistence during migration
- Identified RoomXReservation DELETE needs request body (composite key) — non-standard REST but pragmatic
- ReservationRequest excludes `reservationDate` — server auto-sets to `LocalDate.now()` per REQ-026
- Date conversion strategy: `java.util.Date` (entity) ↔ `LocalDate` (DTO) using `ZoneId.systemDefault()` — timezone edge cases possible but acceptable for date-only fields
- Report DTOs can wrap existing Java records (ClientReservationCountDto etc.) with thin `from()` methods
- All response DTOs embed related entities inline (e.g., ClientResponse contains AddressResponse) — avoids N+1 on frontend but increases payload size; acceptable for small dataset
- Confirmed `spring-boot-starter-web` is NOT in current pom.xml — must be added (app currently has no embedded web server)
- Bug confirmation: RoomXReservationValidator checks `reservation` twice instead of `room` — flagged for backend task to fix
- Conventions consumed: (none)
- Convention touches: created=[architect/api-design-conventions], patched=[]
