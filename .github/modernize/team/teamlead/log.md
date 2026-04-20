## [t1] Set up migration constitution
- Constitution created for Swing→Angular REWRITE mode with 7 principles
- Key decisions: domain module 1:1 mapping, clean REST API boundary, no schema changes, Angular 17+ with standalone components
- Project structure places Angular in `reservation-web/` and new REST controllers in `web/` package
- No source code read — constitution derived from pom.xml, application.yml, docker-compose.yml, README, and directory structure
- Conventions consumed: (none — conventions/teamlead/ empty)
- Convention touches: created=[], patched=[]

## [t7] Implementation plan + testing strategy + task breakdown
- Consumed all 5 dependency artifacts: t1 (constitution), t2 (architecture analysis), t3 (PM spec, 56 REQs), t5 (API contracts + Angular architecture + DTOs + integration), t6 (UX page specs + component library + interaction design)
- Key planning decision: vertical module slicing per constitution Principle III — each domain module is one end-to-end slice (backend controller + DTOs + test + Angular feature). NOT split by technical layer.
- Phase ordering follows entity dependency graph: lookups first (no FKs), then entities with 1 FK (Client→Address, Payment→PaymentMethod, Room→RoomStatus), then complex entities with multiple FKs (Reservation: 3 FKs, Rate: 2 FKs, Room×Reservation: composite key)
- Testing strategy: Playwright E2E (Node.js 22 + Docker both available) + Spring MockMvc integration tests + H2 in-memory DB. Zero legacy tests to migrate.
- 5 lookup modules (Address, ReservationStatus, PaymentMethod, RoomStatus, RoomType) grouped in Phase 3 as parallelizable — they share the same pattern and have no interdependencies
- Rate and RoomReservation depend on Room and Reservation being created first — placed in Phase 7 after Phase 6 (Room)
- Reports use existing database views — minimal backend work, just controller + DTO wrappers
- RoomXReservation composite key DELETE uses request body (non-standard REST but pragmatic per architect decision)
- RoomXReservation validator bug noted in t5-architect integration risks — included as T062 fix task
- Conventions consumed: (none — conventions/teamlead/ empty)
- Convention touches: created=[], patched=[]

## [t8] Validate plan quality gate (spec-to-plan)

- Gate type: spec-to-plan — verifies every REQ-XXX from spec is covered by ≥1 plan item
- Result: PASS — 56/56 requirements covered (100%), Requirement Mapping table present and complete
- All plan item references (Phase X.Y format) are valid against actual plan sections
- Constitution compliance verified across all 7 principles — no violations
- 0 findings at any severity level
- This was a pure audit task — no source code modified, only checkpoint YAML + index artifact written
- Conventions consumed: (none)
- Convention touches: created=[], patched=[]

## [t22] Conformance Review — testing strategy conformance and implementation completeness
- **VERDICT: FAIL** — 1 CRITICAL, 3 HIGH, 2 MEDIUM, 2 LOW findings
- CRITICAL finding: all 17 Playwright E2E tests use `APIRequestContext` (HTTP API calls), not browser interactions. Zero `page.goto()`, `page.click()`, `page.fill()` calls. Angular SPA has zero browser-level verification. Constitution Principle V violated.
- Key discovery: the tester's Playwright suite is effectively a second REST API test layer, duplicating MockMvc coverage from a different angle. The Angular components, routes, dialogs, tables, and snackbars are completely untested.
- The `playwright.config.ts` baseURL is `http://localhost:8080` (backend directly), not `http://localhost:4200` (Angular dev server) as required by the testing strategy.
- Missing spec files: navigation.spec.ts, reservation.spec.ts, payment.spec.ts, room-reservation.spec.ts, validation.spec.ts, full-workflow.spec.ts
- Stale BUG-02 comment in rooms-and-reports.spec.ts prevents report tests from running despite the bug being fixed.
- Backend integration tests (118 tests, 16 files) are fully conformant with the testing strategy.
- Security remediation (SEC-01, SEC-02) confirmed fixed. Architecture review (t19) PASS confirmed.
- **Lesson learned**: Conformance review MUST distinguish between "uses Playwright framework" and "tests in a browser." API-level Playwright tests are valuable but fundamentally different from browser E2E tests.
- Conventions consumed: (none)
- Convention touches: created=[], patched=[]

## [t22.2] Conformance Re-Review after E2E & date validation remediation
- **VERDICT: PASS** — 0 CRITICAL, 0 HIGH, 4 MEDIUM, 1 LOW
- F-01 (CRITICAL): RESOLVED — 26 browser-level Playwright tests now exist across 3 spec files (navigation.spec.ts, address-crud.spec.ts, reports.spec.ts). Constitution Principle V compliance restored.
- F-03 (HIGH): RESOLVED — 18 navigation browser tests cover all 14 routes + sidebar groups + active link + redirect.
- F-02 (HIGH→MEDIUM): Downgraded — J1 workflow not browser-automated, but individual components verified and browser E2E infrastructure proven.
- F-04 (HIGH→MEDIUM): Downgraded — payment/reservation/room-reservation lack browser CRUD specs but have full API + MockMvc + navigation coverage.
- F-08 (LOW): RESOLVED — `@AssertTrue` + `dateRangeValidator` cross-field date validation (REQ-027).
- F-07 (LOW): RESOLVED — playwright config `browser-e2e` project targets `:4200`.
- F-05, F-06 remain MEDIUM — stale BUG-02 comment and partial validation journey coverage.
- **Key judgment call**: Downgrading F-02/F-04 from HIGH to MEDIUM because the systemic constitution violation (zero browser tests) is now resolved. Remaining gaps are incremental coverage work.
- Total automated tests: 161 (118 MockMvc + 17 API E2E + 26 browser E2E).
- Conventions consumed: (none)
- Convention touches: created=[], patched=[]
