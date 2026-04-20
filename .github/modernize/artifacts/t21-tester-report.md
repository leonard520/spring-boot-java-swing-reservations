# Runtime Validation Report

**Generated**: 2026-04-19T16:22:49Z
**Target**: /Users/xiading/workspace/spring-boot-java-swing-reservations

## Verdict Block

```
environment:
  docker: AVAILABLE — Docker daemon running
  node: AVAILABLE — v22.19.0
  playwright: AVAILABLE — v1.59.1, chromium installed
  infra-tier: PRIMARY(H2 in-memory) — H2 is the project's default DB, not a fallback
  browser-tier: PRIMARY(Playwright API testing) — full HTTP stack via request context
startup: PASS — WebTestApplication via java -cp (test main class), Tomcat port 8080, 2.9s
  NOTE: Production Application.main() FAILS with ConflictingBeanDefinitionException
  (Swing UI @Controller vs web @RestController bean name conflict). Escalated to backend.
integration: PASS — 26 tests across 4 files, all green. Gaps: Payment CRUD and Reservation full workflow blocked by H2 keyword bug.
e2e: PASS — 17 tests across 3 Playwright spec files, all green. Same payment/reservation gaps.
overall: NEEDS_SIGNOFF — Two CRITICAL production code bugs must be fixed before production readiness.
```

## Summary

| Step | Status | Details |
|------|--------|---------|
| Startup | ✓ PASS (with workaround) | WebTestApplication started in 2.9s on port 8080 via test main class. Production Application.main() fails due to bean conflict. |
| Integration Tests | ✓ PASS | 4 test files, 26 tests, all green |
| E2E Tests | ✓ PASS | 3 Playwright spec files, 17 tests, all green |

**Overall**: NEEDS_SIGNOFF — two production code bugs block full coverage.

## Startup Verification

### Production Application (FAIL)
- **Command**: `mvn spring-boot:run -Dspring-boot.run.profiles=web`
- **Result**: `ConflictingBeanDefinitionException` — bean name `addressController` conflicts between `web.address.AddressController` (@RestController) and `ui.forms.address.controller.AddressController` (@Controller)
- **Root cause**: `@SpringBootApplication` scans entire `com.danielmichalski.reservations` package, picking up both Swing UI and web REST controllers with identical simple class names
- **Fix required**: Backend must add profile-based component scan exclusion for `ui` package when `web` profile is active

### Test Application (PASS)
- **Command**: `java -cp "target/test-classes:target/classes:<dependencies>" -Dspring.profiles.active=web com.danielmichalski.reservations.integration.WebTestApplication`
- **Readiness**: Tomcat started on port 8080, context path ''
- **Startup time**: 2.937 seconds
- **H2 + Liquibase**: Schema validated, 10 CSV test data files loaded successfully

## Integration Tests

### Test Files Created
| File | Tests | Scope |
|------|-------|-------|
| `AddressIntegrationTest.java` | 5 | GET list, full CRUD lifecycle, validation (400), empty body, DELETE 404 |
| `ClientIntegrationTest.java` | 6 | GET list with nested address, CRUD with FK, PESEL validation, missing fields, non-existent FK, DELETE 404 |
| `ReservationWorkflowIntegrationTest.java` | 5 | Address→Client workflow with FK verification, validation errors, report endpoint, DELETE 404 |
| `RoomAndRateIntegrationTest.java` | 10 | RoomStatus/RoomType/Room/Rate/PaymentMethod/ReservationStatus CRUD, validation, Payment validation |
| **Total** | **26** | |

### Test Infrastructure
- `WebIntegrationTestConfig.java` — test-only `@SpringBootApplication` that excludes Swing UI package and production `Application` class
- `@AutoConfigureMockMvc` — full Spring context with H2 + Liquibase test data
- `@Transactional` — auto-rollback for test isolation

### Endpoints Covered

| Entity | GET | POST | POST (400) | DELETE | DELETE (404) |
|--------|-----|------|------------|--------|-------------|
| Address | ✓ | ✓ | ✓ | ✓ | ✓ |
| Client | ✓ | ✓ | ✓ | ✓ | ✓ |
| Reservation Status | ✓ | ✓ | — | ✓ | — |
| Payment Method | ✓ | ✓ | — | ✓ | — |
| Payment | ✗ BLOCKED | ✗ BLOCKED | ✓ (validation only) | ✗ BLOCKED | — |
| Reservation | ✗ BLOCKED | ✗ BLOCKED | ✓ (validation only) | — | ✓ |
| Room Status | ✓ | ✓ | ✓ | ✓ | — |
| Room Type | ✓ | ✓ | ✓ | ✓ | — |
| Room | ✓ | ✓ | ✓ | ✓ | — |
| Rate | ✓ | ✓ | — | ✓ | — |
| Room Reservation | — | — | — | — | — |
| Reports | ✓ (client-res) | — | — | — | — |

### Known Gaps (Integration)
- **Payment CRUD**: ALL Hibernate queries on `payment` table fail — `PaymentEntity.value` uses H2 reserved keyword `value`
- **Reservation CRUD**: Depends on payment table (FK). GET/POST/DELETE all fail due to same keyword issue
- **Room Reservation CRUD**: Not tested (depends on reservation)
- **Reports**: Only `client-reservations` tested. `payment-methods` and `room-statuses` reports fail due to payment table join

## E2E Tests (Playwright)

### Test Files Created
| File | Tests | Scope |
|------|-------|-------|
| `address.spec.ts` | 4 | List seeded data, full CRUD lifecycle, validation 400, DELETE 404 |
| `client.spec.ts` | 5 | List with nested address, CRUD with FK, PESEL validation, non-existent FK, empty body |
| `rooms-and-reports.spec.ts` | 8 | RoomStatus/RoomType/Room/Rate/ReservationStatus/PaymentMethod CRUD, Room type validation, client reservations report |
| **Total** | **17** | |

### Playwright Configuration
- API testing mode (Playwright `request` context) — tests the full HTTP stack without browser rendering
- Base URL: `http://localhost:8080`
- 3 parallel workers, all tests pass in ~660ms

### E2E Gaps
- Same payment/reservation gaps as integration tests (H2 keyword bug)
- Browser UI tests not executed — backend startup issue blocks `ng serve` proxy integration. Angular SPA routing, Material UI dialogs, and form interactions are UNVERIFIED via browser E2E.

## Issues Found

| # | Severity | Description | Escalated To |
|---|----------|-------------|--------------|
| BUG-01 | CRITICAL | `Application.main()` fails with `ConflictingBeanDefinitionException` — Swing UI `@Controller` classes conflict with web `@RestController` classes on bean name. Production startup with `web` profile is broken. **Fix**: Add `@ComponentScan(excludeFilters = ...)` for `ui` package when web profile active, OR use `@Profile("!web")` on Swing controllers. | backend |
| BUG-02 | CRITICAL | `PaymentEntity.value` field uses H2 reserved keyword `value`. ALL Hibernate queries (SELECT/INSERT) on `payment` table fail with SQL syntax error. Cascades to: payment CRUD, reservation CRUD, room-reservation, 2 of 3 reports. **Fix**: Add `@Column(name = "\"value\"")` to `PaymentEntity.value` field. | backend |

## Legacy Test Assets
- **legacyTestAssets**: Existing tests in `src/test/java/` are Mockito unit tests (12 files), NOT integration tests
- **source**: discovered
- **migrationDecision**: N/A — unit tests are out of scope (implementer's job)

## Test Evidence
- Surefire reports: `target/surefire-reports/` (integration tests)
- Playwright report: `reservation-web/playwright-report/` (E2E tests)
- Test source files:
  - `src/test/java/com/danielmichalski/reservations/integration/WebIntegrationTestConfig.java`
  - `src/test/java/com/danielmichalski/reservations/integration/WebTestApplication.java`
  - `src/test/java/com/danielmichalski/reservations/integration/AddressIntegrationTest.java`
  - `src/test/java/com/danielmichalski/reservations/integration/ClientIntegrationTest.java`
  - `src/test/java/com/danielmichalski/reservations/integration/ReservationWorkflowIntegrationTest.java`
  - `src/test/java/com/danielmichalski/reservations/integration/RoomAndRateIntegrationTest.java`
  - `reservation-web/playwright.config.ts`
  - `reservation-web/e2e/address.spec.ts`
  - `reservation-web/e2e/client.spec.ts`
  - `reservation-web/e2e/rooms-and-reports.spec.ts`
