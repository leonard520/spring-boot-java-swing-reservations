# Testing Strategy — Swing to Angular Rewrite

> Part of t7 implementation plan. Consumed by tester role during validation phase.

## 1. Application Type

**appType**: Mixed (REST API backend + Angular SPA frontend)

The target system is a Spring Boot REST API serving JSON endpoints consumed by an Angular 17 single-page application. Both tiers need independent and combined validation.

## 2. Critical User Journeys

| # | Journey | Priority | REQs Covered |
|---|---------|----------|--------------|
| J1 | **Full Reservation Workflow**: Create address → Create client (with address dropdown) → Create payment → Create reservation (with client, payment, status dropdowns) → Assign room to reservation | P1 | REQ-004–011, REQ-020–028, REQ-037–040, REQ-045–048 |
| J2 | **Navigation & Page Access**: Load app → Verify sidebar nav → Navigate to each of 11 CRUD pages → Navigate to each of 3 reports → Verify page titles and table headers | P1 | REQ-001–003, REQ-056 |
| J3 | **CRUD Lifecycle per Module**: For each entity type: list (verify table columns), add (open dialog, fill form, save), verify table refresh, remove, verify table refresh | P1 | REQ-004–048, REQ-054, REQ-055 |
| J4 | **Validation Error Handling**: Attempt to save empty forms → Verify inline error messages. Attempt invalid data (PESEL ≠ 11 chars, amount = 0, fromDate > toDate) → Verify rejection | P1 | REQ-006, REQ-010, REQ-014, REQ-018, REQ-022, REQ-027, REQ-031, REQ-035, REQ-039, REQ-043, REQ-047, REQ-052 |
| J5 | **Reports**: Navigate to each report → Verify correct columns, data aggregation, and filtering (client reservations ≥ 3) | P2 | REQ-049–051 |

## 3. Validation Stack

### 3.1 Primary Validation Stack

| Tier | Tool | Scope | Prerequisite |
|------|------|-------|--------------|
| **Integration (API)** | Spring MockMvc + `@SpringBootTest` + `@AutoConfigureMockMvc` | All 36 REST endpoints: GET/POST/DELETE, validation errors (400), constraint violations (409) | Maven, JDK 17 |
| **Integration (Infra)** | H2 in-memory (PostgreSQL mode) via Liquibase | Real DB schema, seeded test data, FK constraints | Already configured in project |
| **Browser E2E** | Playwright (TypeScript) | All 5 critical journeys rendered in browser: navigation, form dialogs, table rendering, validation messages, snackbars | Node.js 22 ✅, `npx playwright install` |
| **Unit (Frontend)** | Jasmine + Karma (Angular CLI default) | Angular services, validators, pipes | Node.js ✅ |

### 3.2 Environment Verification Results

| Capability | Status | Command | Result |
|-----------|--------|---------|--------|
| Docker | ✅ Available | `docker info` | Daemon running |
| Node.js | ✅ Available | `node --version` | v22.19.0 |
| JDK | ✅ Available | Existing `mvnw` wrapper | JDK 17 (per pom.xml) |
| Playwright | TBD | `npx playwright install --with-deps chromium` | To be verified by tester at execution time |

### 3.3 Fallback Matrix

| Capability Unavailable | What Changes | What Stays | Gap |
|----------------------|--------------|------------|-----|
| Docker only | No impact — H2 in-memory is already the default dev DB | Playwright stays, MockMvc stays | None (H2 is primary) |
| Node.js only | Playwright → MockMvc-only for API validation | Spring integration tests stay | Browser rendering, Angular SPA behavior unverified |
| Playwright install fails | Browser E2E → MockMvc + manual verification | Integration tests stay | SPA routing, dialog interactions, table rendering unverified |

## 4. Test Data Strategy

### 4.1 Backend Integration Tests
- **Seeding**: Liquibase test data already loads via `liquibase-changelog-test-data.xml` (CSV-based: address.csv, client.csv, payment.csv, etc.)
- **Isolation**: Each test class uses `@Transactional` with auto-rollback. Tests that need committed data use `@Sql` scripts with cleanup.
- **Uniqueness**: Test-created entities use UUID-suffixed names (e.g., `"Test Client {uuid}"`) to avoid collisions.

### 4.2 Playwright E2E Tests
- **Prerequisite**: Backend running with `web` profile + H2 with Liquibase test data.
- **Seeding**: Rely on Liquibase-seeded baseline data for read scenarios. For create/delete scenarios, each test creates its own entities via API calls in `beforeEach` and cleans up in `afterEach`.
- **Isolation**: Each test suite operates on its own entity instances. No shared mutable state between test files.
- **Server management**: Tests start against `http://localhost:4200` (Angular dev server proxying to `:8080`). Backend started before test run.

## 5. Test Organization

### 5.1 Backend Tests
```
src/test/java/com/danielmichalski/reservations/web/
├── address/
│   └── AddressControllerTest.java       ← MockMvc tests for /api/addresses
├── client/
│   └── ClientControllerTest.java
├── payment/
│   ├── PaymentControllerTest.java
│   └── PaymentMethodControllerTest.java
├── reservation/
│   ├── ReservationControllerTest.java
│   └── ReservationStatusControllerTest.java
├── room/
│   ├── RoomControllerTest.java
│   ├── RoomStatusControllerTest.java
│   └── RoomTypeControllerTest.java
├── rate/
│   └── RateControllerTest.java
├── roomreservation/
│   └── RoomReservationControllerTest.java
└── report/
    └── ReportControllerTest.java
```

### 5.2 Playwright E2E Tests
```
reservation-web/e2e/
├── playwright.config.ts
├── fixtures/
│   └── test-helpers.ts                  ← API helper functions for data setup/teardown
├── navigation.spec.ts                   ← J2: sidebar nav, page access
├── address.spec.ts                      ← J3: CRUD lifecycle for addresses
├── client.spec.ts                       ← J3: CRUD + dropdown loading
├── reservation.spec.ts                  ← J3: CRUD + multiple dropdowns + date pickers
├── reservation-status.spec.ts           ← J3: simple CRUD
├── payment.spec.ts                      ← J3: CRUD + date picker
├── payment-method.spec.ts               ← J3: simple CRUD
├── room.spec.ts                         ← J3: CRUD + dropdown
├── room-status.spec.ts                  ← J3: simple CRUD
├── room-type.spec.ts                    ← J3: CRUD + number input
├── rate.spec.ts                         ← J3: CRUD + multiple dropdowns
├── room-reservation.spec.ts             ← J3: CRUD + composite key delete
├── validation.spec.ts                   ← J4: validation error scenarios
├── reports.spec.ts                      ← J5: all 3 reports
└── full-workflow.spec.ts                ← J1: end-to-end reservation workflow
```

## 6. Legacy Test Assets

- **legacyTestAssets**: None — zero test classes exist in the source project (`src/test/` is empty)
- **source**: discovered (scanned `src/test/`)
- **migrationDecision**: N/A
- **migrationRationale**: No legacy tests to migrate

## 7. Acceptance Criteria per Journey

| Journey | PASS Criteria |
|---------|--------------|
| J1 | Full workflow completes: address created → client created with address dropdown → payment created → reservation created with all dropdowns → room assigned. All entities visible in their respective tables. |
| J2 | All 17 routes load without error. Sidebar nav highlights active route. Page titles match spec. |
| J3 | For each of 11 entities: table loads with correct columns, add dialog opens and saves, table refreshes with new row, remove deletes and table refreshes. |
| J4 | All 12 validation scenarios produce inline error messages. No invalid data saved to DB. |
| J5 | All 3 reports display correct columns and aggregated data. Client reservations report filters to ≥3. |

## 8. Validation Review Expectations

The conformance reviewer should verify:
1. All 36 REST endpoints have at least one MockMvc test (GET list, POST valid, POST invalid → 400, DELETE)
2. All 11 CRUD pages have Playwright tests covering list, add, remove
3. All 5 critical journeys have passing Playwright specs
4. Test data isolation — no test depends on another test's side effects
5. Validation error tests cover all `REQ-0xx` validation requirements
6. Reports tests verify aggregation logic, not just page loading
