# Implementation Plan — Swing to Angular Rewrite

> Governed by: `.github/modernize/artifacts/t1-teamlead-constitution.md` v1.0.0

## Summary

Rewrite the Swing desktop reservation management system as an Angular 17 SPA backed by a Spring Boot REST API. 56 requirements (REQ-001–REQ-056), 12 user stories, 9 implementation phases, ~65 tasks. Vertical module slicing — each domain module is implemented end-to-end (backend controller + DTOs + Angular feature) before moving to the next.

## Technical Context

### Source Architecture (per t2-architect)
- Spring Boot 3.2.2 + Java 17 + Swing GUI
- 11 JPA entities across 6 domain packages (address, client, payment, rate, reservation, room)
- Service → Repository → Entity layering (clean, reusable)
- 3 database views consumed by report screens
- H2 in-memory (PostgreSQL mode) + Liquibase schema management
- Zero existing tests

### Target Architecture (per t5-architect)
- **Backend**: Existing Spring Boot + new REST controllers in `web/` package + DTOs + GlobalExceptionHandler + CORS
- **Frontend**: Angular 17 standalone components + Angular Material + Reactive Forms + lazy-loaded routes
- **Integration**: Angular dev proxy (`/api` → `:8080`), Jackson ISO-8601 date serialization
- **New backend dependencies**: `spring-boot-starter-web`, `spring-boot-starter-validation`, `springdoc-openapi-starter-webmvc-ui`
- **Profile**: `web` profile for headless mode (no Swing)

### Key Design Decisions (per t5-architect)
1. Angular Material for UI components (mat-table, mat-dialog, mat-form-field, mat-datepicker)
2. Standalone components (no NgModules)
3. Reactive Forms with validators mirroring backend validation
4. MatDialog for add forms (preserves Swing modal pattern)
5. No authentication (out of scope per constitution)

## Constitution Check

| Principle | Compliance |
|-----------|-----------|
| I. Functional Equivalence First | All 11 forms + 3 reports + navigation covered in plan |
| II. Clean API Boundary | REST-only communication; DTOs defined in t5 |
| III. Domain Module Preservation | 6 domain modules map 1:1 to backend controller packages and Angular feature modules |
| IV. Separation of Concerns | Backend owns validation + persistence; Angular owns routing + rendering |
| V. Incremental Verification | Each phase produces testable vertical slices |
| VI. Shared Database, No Schema Changes | Liquibase schema untouched; existing entities reused |
| VII. No Legacy UI Dependency | Angular project in `reservation-web/` with zero Swing imports |

## Applied Guidelines

- Per t5-architect: Angular CLI `ng new` with `--style=scss --routing --ssr=false --skip-git`
- Per t5-architect: `proxy.conf.json` for dev, CORS `WebConfig` for production
- Per t5-architect: `@Profile("!web")` on Swing beans to allow coexistence
- Per t6-ux: Sidebar nav replaces button-grid navigation
- Per t6-ux: Dialog-based add forms with inline validation (not popup alerts)
- Per t6-ux: Confirmation dialog before delete operations
- Per t1-constitution: TypeScript strict mode, REST endpoints as `/api/<domain-plural>`

---

## Phase 1: Backend Foundation

Backend infrastructure: web dependencies, profile configuration, global error handling, CORS. No domain-specific code yet.

### Plan Items

**1.1** Add `spring-boot-starter-web`, `spring-boot-starter-validation`, `springdoc-openapi-starter-webmvc-ui` to `pom.xml`. [REQ-056]

**1.2** Create `application-web.yml` with `spring.main.headless=true` and Swagger config. Add `@Profile("!web")` to Swing entry point in `Application.java`. [REQ-056]

**1.3** Create `GlobalExceptionHandler` (@ControllerAdvice) handling `MethodArgumentNotValidException` → 400, `DataIntegrityViolationException` → 409, generic → 500. Create `ErrorResponse` DTO. [REQ-052]

**1.4** Create `WebConfig` (CORS for `/api/**`). [REQ-056]

**1.5** Create Jackson date serialization config in `application-web.yml` (`write-dates-as-timestamps: false`). Create `DateConverter` utility for `java.util.Date` ↔ `LocalDate`. [REQ-053]

### Tasks

- [ ] T001 [Plan:1.1] Add web/validation/springdoc dependencies to pom.xml
- [ ] T002 [Plan:1.2] Create application-web.yml with headless config + springdoc settings. Add @Profile("!web") to Swing UI controller beans [Source: src/main/java/com/danielmichalski/reservations/Application.java]
- [ ] T003 [Plan:1.3] Create GlobalExceptionHandler in web/ package with 400/409/500 mapping + ErrorResponse DTO [Source: src/main/java/com/danielmichalski/reservations/commons/validation/]
- [ ] T004 [Plan:1.4] Create WebConfig with CORS mapping for /api/**
- [ ] T005 [Plan:1.5] Configure Jackson date format in application-web.yml + create DateConverter utility class
- [ ] T006 [Plan:1.1–1.5] Write MockMvc smoke test: verify app starts with web profile, /v3/api-docs returns 200, CORS headers present

---

## Phase 2: Angular Project Scaffold

Initialize Angular project, configure Material, set up shared components, routing shell, and dev proxy.

### Plan Items

**2.1** Initialize Angular CLI project in `reservation-web/` with `--style=scss --routing --ssr=false --skip-git`. Install Angular Material. [REQ-056]

**2.2** Configure `tsconfig.json` (strict: true), `proxy.conf.json` (/api → :8080), environment files. [REQ-056]

**2.3** Create `AppComponent` shell: toolbar + sidenav (sidebar navigation per t6-ux shell spec) + router-outlet. [REQ-001, REQ-002, REQ-003]

**2.4** Create `app.routes.ts` with top-level routes (home, forms/**, reports/**). Create `HomeComponent` (dashboard page per t6-ux P-01). [REQ-001]

**2.5** Create `FormsHubComponent` and `ReportsHubComponent` (hub pages per t6-ux P-01). Configure `forms.routes.ts` and `reports.routes.ts` with lazy-loaded feature routes. [REQ-002, REQ-003]

**2.6** Create shared components: `ConfirmDialogComponent` (generic delete confirmation), `ValidationErrorsComponent` (inline mat-error display), `DateFormatPipe`. [REQ-052, REQ-053, REQ-055]

**2.7** Create `ApiErrorInterceptor` (HTTP error interceptor for snackbar notifications). [REQ-052]

### Tasks

- [ ] T007 [Plan:2.1] Run `ng new reservation-web --style=scss --routing --ssr=false --skip-git` + `ng add @angular/material`
- [ ] T008 [Plan:2.2] Configure tsconfig strict mode, proxy.conf.json, environment files
- [ ] T009 [Plan:2.3] Create AppComponent with mat-toolbar + mat-sidenav (sidebar nav with Forms/Reports groups per t6-ux shell) + router-outlet
- [ ] T010 [Plan:2.4] Create app.routes.ts with home/forms/reports routes. Create HomeComponent (dashboard with quick actions + forms grid + reports grid per t6-ux P-01)
- [ ] T011 [Plan:2.5] Create FormsHubComponent + ReportsHubComponent. Create forms.routes.ts + reports.routes.ts with lazy-loaded feature routes (all 11 CRUD + 3 reports)
- [ ] T012 [P] [Plan:2.6] Create ConfirmDialogComponent (generic MatDialog for delete confirmation)
- [ ] T013 [P] [Plan:2.6] Create ValidationErrorsComponent (reusable inline mat-error display for form fields)
- [ ] T014 [P] [Plan:2.6] Create DateFormatPipe (dd-MM-yyyy consistent formatting)
- [ ] T015 [Plan:2.7] Create ApiErrorInterceptor (HttpInterceptor for 400/409/500 → MatSnackBar notifications)
- [ ] T016 [Plan:2.1–2.7] Verify Angular app builds (`ng build`) and serves (`ng serve`) with proxy to backend

---

## Phase 3: P1 — Lookup Data Modules (Address, Reservation Status, Payment Method, Room Status, Room Type)

Simple CRUD entities with no foreign key dependencies. These are prerequisites for dependent entities in later phases. Grouped because they share the same pattern: list + add + remove, text-only fields (no dropdowns to external entities).

### Plan Items

**3.1** Address module — backend: `AddressController` + `AddressRequest`/`AddressResponse` DTOs + tests. Frontend: `address.model.ts`, `address.service.ts`, `AddressListComponent`, `AddressFormDialogComponent`, `address.routes.ts`. [REQ-004, REQ-005, REQ-006, REQ-007]

**3.2** Reservation Status module — backend: `ReservationStatusController` + DTOs + tests. Frontend: model, service, list, form-dialog, routes. [REQ-012, REQ-013, REQ-014, REQ-015]

**3.3** Payment Method module — backend: `PaymentMethodController` + DTOs + tests. Frontend: model, service, list, form-dialog, routes. [REQ-016, REQ-017, REQ-018, REQ-019]

**3.4** Room Status module — backend: `RoomStatusController` + DTOs + tests. Frontend: model, service, list, form-dialog, routes. [REQ-029, REQ-030, REQ-031, REQ-032]

**3.5** Room Type module — backend: `RoomTypeController` + DTOs + tests. Frontend: model, service, list, form-dialog, routes. [REQ-033, REQ-034, REQ-035, REQ-036]

### Tasks

**Address (REQ-004–007)**
- [ ] T017 [P] [US8] [Plan:3.1] Create AddressController (GET/POST/DELETE /api/addresses) + AddressRequest/AddressResponse DTOs [Source: src/main/java/com/danielmichalski/reservations/domain/address/entity/AddressEntity.java] [Source: src/main/java/com/danielmichalski/reservations/domain/address/service/AddressService.java]
- [ ] T018 [P] [US8] [Plan:3.1] Create AddressControllerTest (MockMvc: list, create valid, create invalid → 400, delete, delete referenced → 409)
- [ ] T019 [P] [US8] [Plan:3.1] Create Angular address feature: address.model.ts, address.service.ts, AddressListComponent (mat-table with 5 columns), AddressFormDialogComponent (5 text fields + validation), address.routes.ts

**Reservation Status (REQ-012–015)**
- [ ] T020 [P] [US9] [Plan:3.2] Create ReservationStatusController + DTOs [Source: src/main/java/com/danielmichalski/reservations/domain/reservation/entity/ReservationStatusEntity.java] [Source: src/main/java/com/danielmichalski/reservations/domain/reservation/service/ReservationStatusService.java]
- [ ] T021 [P] [US9] [Plan:3.2] Create ReservationStatusControllerTest (MockMvc)
- [ ] T022 [P] [US9] [Plan:3.2] Create Angular reservation-status feature: model, service, list (1 column), form-dialog (1 field), routes

**Payment Method (REQ-016–019)**
- [ ] T023 [P] [US9] [Plan:3.3] Create PaymentMethodController + DTOs [Source: src/main/java/com/danielmichalski/reservations/domain/payment/entity/PaymentMethodEntity.java] [Source: src/main/java/com/danielmichalski/reservations/domain/payment/service/PaymentMethodService.java]
- [ ] T024 [P] [US9] [Plan:3.3] Create PaymentMethodControllerTest (MockMvc)
- [ ] T025 [P] [US9] [Plan:3.3] Create Angular payment-method feature: model, service, list (1 column), form-dialog (1 field), routes

**Room Status (REQ-029–032)**
- [ ] T026 [P] [US9] [Plan:3.4] Create RoomStatusController + DTOs [Source: src/main/java/com/danielmichalski/reservations/domain/room/entity/RoomStatusEntity.java] [Source: src/main/java/com/danielmichalski/reservations/domain/room/service/RoomStatusService.java]
- [ ] T027 [P] [US9] [Plan:3.4] Create RoomStatusControllerTest (MockMvc)
- [ ] T028 [P] [US9] [Plan:3.4] Create Angular room-status feature: model, service, list (2 columns), form-dialog (2 fields), routes

**Room Type (REQ-033–036)**
- [ ] T029 [P] [US9] [Plan:3.5] Create RoomTypeController + DTOs [Source: src/main/java/com/danielmichalski/reservations/domain/room/entity/RoomTypeEntity.java] [Source: src/main/java/com/danielmichalski/reservations/domain/room/service/RoomTypeService.java]
- [ ] T030 [P] [US9] [Plan:3.5] Create RoomTypeControllerTest (MockMvc)
- [ ] T031 [P] [US9] [Plan:3.5] Create Angular room-type feature: model, service, list (2 columns), form-dialog (description text + multiplier number 1–10), routes

---

## Phase 4: P1 — Client Module (depends on Address)

Client has a foreign key to Address (dropdown populated from `/api/addresses`). This establishes the dropdown-from-API pattern used by all subsequent dependent entities.

### Plan Items

**4.1** Client backend: `ClientController` (GET/POST/DELETE) + `ClientRequest`/`ClientResponse` DTOs. POST maps `addressId` to `AddressEntity` via repository lookup. [REQ-008, REQ-009, REQ-010, REQ-011]

**4.2** Client frontend: `client.model.ts`, `client.service.ts`, `ClientListComponent` (6 columns, address displayed as composite string), `ClientFormDialogComponent` (5 text fields + address dropdown from AddressService), `client.routes.ts`. [REQ-008, REQ-009, REQ-010, REQ-011, REQ-054]

### Tasks

- [ ] T032 [US2] [Plan:4.1] Create ClientController + ClientRequest/ClientResponse DTOs. Map addressId → AddressEntity in POST [Source: src/main/java/com/danielmichalski/reservations/domain/client/entity/ClientEntity.java] [Source: src/main/java/com/danielmichalski/reservations/domain/client/service/ClientService.java] [Source: src/main/java/com/danielmichalski/reservations/domain/client/validation/ClientValidator.java]
- [ ] T033 [US2] [Plan:4.1] Create ClientControllerTest (MockMvc: list, create valid with addressId, create with PESEL ≠ 11 → 400, delete)
- [ ] T034 [US2] [Plan:4.2] Create Angular client feature: model, service, ClientListComponent (6 columns, address composite display), ClientFormDialogComponent (5 text fields + address dropdown loaded from AddressService), client.routes.ts

---

## Phase 5: P1 — Payment Module (depends on Payment Method)

Payment has a foreign key to Payment Method + includes a date picker field. Establishes the date-handling pattern.

### Plan Items

**5.1** Payment backend: `PaymentController` + `PaymentRequest`/`PaymentResponse` DTOs. POST maps `paymentMethodId` → entity lookup. Date serialization via Jackson ISO-8601 config + DateConverter. [REQ-020, REQ-021, REQ-022, REQ-023, REQ-053]

**5.2** Payment frontend: model, service, `PaymentListComponent` (3 columns, date formatted via DateFormatPipe), `PaymentFormDialogComponent` (payment-method dropdown + value number input + date picker), routes. [REQ-020, REQ-021, REQ-022, REQ-023, REQ-053, REQ-054]

### Tasks

- [ ] T035 [US6] [Plan:5.1] Create PaymentController + PaymentRequest/PaymentResponse DTOs. Map paymentMethodId → entity. Handle Date ↔ LocalDate conversion [Source: src/main/java/com/danielmichalski/reservations/domain/payment/entity/PaymentEntity.java] [Source: src/main/java/com/danielmichalski/reservations/domain/payment/service/PaymentService.java] [Source: src/main/java/com/danielmichalski/reservations/domain/payment/validation/PaymentValidator.java]
- [ ] T036 [US6] [Plan:5.1] Create PaymentControllerTest (MockMvc: list, create valid, create value=0 → 400, create missing date → 400, delete)
- [ ] T037 [US6] [Plan:5.2] Create Angular payment feature: model, service, PaymentListComponent (3 columns, date pipe), PaymentFormDialogComponent (dropdown + number + datepicker), routes

---

## Phase 6: P1 — Room Module (depends on Room Status)

Room has a foreign key to Room Status + a constrained numeric field (numberOfPeople 1–5).

### Plan Items

**6.1** Room backend: `RoomController` + `RoomRequest`/`RoomResponse` DTOs. POST maps `roomStatusId` → entity. [REQ-037, REQ-038, REQ-039, REQ-040]

**6.2** Room frontend: model, service, `RoomListComponent` (3 columns, roomStatus as composite display), `RoomFormDialogComponent` (room-status dropdown + number 1–5 + description), routes. [REQ-037, REQ-038, REQ-039, REQ-040, REQ-054]

### Tasks

- [ ] T038 [US4] [Plan:6.1] Create RoomController + RoomRequest/RoomResponse DTOs [Source: src/main/java/com/danielmichalski/reservations/domain/room/entity/RoomEntity.java] [Source: src/main/java/com/danielmichalski/reservations/domain/room/service/RoomService.java] [Source: src/main/java/com/danielmichalski/reservations/domain/room/validation/RoomValidator.java]
- [ ] T039 [US4] [Plan:6.1] Create RoomControllerTest (MockMvc: list, create valid, create numberOfPeople=0 → 400, create missing roomStatusId → 400, delete)
- [ ] T040 [US4] [Plan:6.2] Create Angular room feature: model, service, RoomListComponent (3 columns), RoomFormDialogComponent (dropdown + number 1–5 + text), routes

---

## Phase 7: P1 — Reservation + Rate + Room×Reservation Modules

The most complex modules. Reservation depends on ReservationStatus, Payment, Client (3 dropdowns + 2 date pickers + auto-date). Rate depends on Room, RoomType. Room×Reservation depends on Room, Reservation (composite key).

### Plan Items

**7.1** Reservation backend: `ReservationController` + DTOs. POST maps 3 FK IDs → entities, auto-sets `reservationDate = LocalDate.now()`. Cross-field validation: `fromDate < toDate`. [REQ-024, REQ-025, REQ-026, REQ-027, REQ-028]

**7.2** Reservation frontend: model, service, `ReservationListComponent` (7 columns), `ReservationFormDialogComponent` (3 dropdowns + 2 date pickers + amount number input, cross-field date validation), routes. [REQ-024, REQ-025, REQ-026, REQ-027, REQ-028, REQ-053, REQ-054]

**7.3** Rate backend: `RateController` + DTOs. POST maps `roomId` + `roomTypeId` → entities. [REQ-041, REQ-042, REQ-043, REQ-044]

**7.4** Rate frontend: model, service, `RateListComponent` (3 columns), `RateFormDialogComponent` (2 dropdowns + numeric rate), routes. [REQ-041, REQ-042, REQ-043, REQ-044, REQ-054]

**7.5** Room×Reservation backend: `RoomReservationController` + DTOs. Composite key entity. DELETE via request body (roomId + reservationId). [REQ-045, REQ-046, REQ-047, REQ-048]

**7.6** Room×Reservation frontend: model, service, `RoomReservationListComponent` (3 columns — corrected headers per t6-ux), `RoomReservationFormDialogComponent` (2 dropdowns + price), routes. [REQ-045, REQ-046, REQ-047, REQ-048, REQ-054]

### Tasks

**Reservation (REQ-024–028)**
- [ ] T041 [US3] [Plan:7.1] Create ReservationController + ReservationRequest/ReservationResponse DTOs. Map 3 FK IDs → entities. Auto-set reservationDate. Add cross-field fromDate < toDate validation [Source: src/main/java/com/danielmichalski/reservations/domain/reservation/entity/ReservationEntity.java] [Source: src/main/java/com/danielmichalski/reservations/domain/reservation/service/ReservationService.java] [Source: src/main/java/com/danielmichalski/reservations/domain/reservation/validation/ReservationValidator.java]
- [ ] T042 [US3] [Plan:7.1] Create ReservationControllerTest (MockMvc: list, create valid, create fromDate > toDate → 400, create amount=0 → 400, verify reservationDate auto-set, delete)
- [ ] T043 [US3] [Plan:7.2] Create Angular reservation feature: model, service, ReservationListComponent (7 columns), ReservationFormDialogComponent (3 dropdowns + 2 datepickers + amount + cross-field validation), routes

**Rate (REQ-041–044)**
- [ ] T044 [P] [US7] [Plan:7.3] Create RateController + RateRequest/RateResponse DTOs [Source: src/main/java/com/danielmichalski/reservations/domain/rate/entity/RateEntity.java] [Source: src/main/java/com/danielmichalski/reservations/domain/rate/service/RateService.java] [Source: src/main/java/com/danielmichalski/reservations/domain/rate/validation/RateValidator.java]
- [ ] T045 [P] [US7] [Plan:7.3] Create RateControllerTest (MockMvc: list, create valid, create defaultRate=0 → 400, delete)
- [ ] T046 [P] [US7] [Plan:7.4] Create Angular rate feature: model, service, RateListComponent (3 columns), RateFormDialogComponent (2 dropdowns + numeric rate), routes

**Room × Reservation (REQ-045–048)**
- [ ] T047 [US5] [Plan:7.5] Create RoomReservationController + DTOs. Handle composite key delete via request body [Source: src/main/java/com/danielmichalski/reservations/domain/room/entity/RoomXReservationEntity.java] [Source: src/main/java/com/danielmichalski/reservations/domain/room/service/RoomXReservationService.java] [Source: src/main/java/com/danielmichalski/reservations/domain/room/validation/RoomXReservationValidator.java]
- [ ] T048 [US5] [Plan:7.5] Create RoomReservationControllerTest (MockMvc: list, create valid, create roomPrice=0 → 400, delete with composite key)
- [ ] T049 [US5] [Plan:7.6] Create Angular room-reservation feature: model, service, RoomReservationListComponent (3 corrected columns), RoomReservationFormDialogComponent (2 dropdowns + price), routes

---

## Phase 8: P2/P3 — Reports

Read-only report endpoints consuming existing database views. Angular report components are simple read-only tables.

### Plan Items

**8.1** Reports backend: `ReportController` with 3 GET endpoints. Reuse existing view queries via services/repositories. Return typed DTOs (`ClientReservationCountResponse`, `PaymentMethodCountResponse`, `RoomStatusCountResponse`). [REQ-049, REQ-050, REQ-051]

**8.2** Reports frontend: 3 report components (simple mat-table, no add/remove), each loaded from their respective report endpoint. [REQ-049, REQ-050, REQ-051]

### Tasks

- [ ] T050 [US10,US11,US12] [Plan:8.1] Create ReportController with GET /api/reports/client-reservations, /payment-methods, /room-statuses. Create 3 response DTOs. Wire to existing domain services/views [Source: src/main/java/com/danielmichalski/reservations/domain/reservation/repository/] [Source: src/main/java/com/danielmichalski/reservations/domain/payment/repository/] [Source: src/main/java/com/danielmichalski/reservations/domain/room/repository/]
- [ ] T051 [US10,US11,US12] [Plan:8.1] Create ReportControllerTest (MockMvc: verify each report endpoint returns expected structure + client reservations filters ≥3)
- [ ] T052 [P] [US10] [Plan:8.2] Create Angular client-reservations report: ClientReservationsReportComponent (3 columns, read-only mat-table)
- [ ] T053 [P] [US11] [Plan:8.2] Create Angular payment-methods report: PaymentMethodsReportComponent (2 columns, read-only)
- [ ] T054 [P] [US12] [Plan:8.2] Create Angular room-statuses report: RoomStatusesReportComponent (2 columns, read-only)

---

## Phase 9: E2E Testing + Polish

Playwright E2E tests covering all 5 critical journeys. Final cross-cutting polish.

### Plan Items

**9.1** Set up Playwright in `reservation-web/e2e/`: config file, test helpers for API-based data setup/teardown. [REQ-052, REQ-055, REQ-056]

**9.2** E2E tests: navigation + page access (J2). [REQ-001, REQ-002, REQ-003]

**9.3** E2E tests: CRUD lifecycle per module (J3) — for each of 11 entities: list, add via dialog, verify table refresh, remove. [REQ-004–048, REQ-055]

**9.4** E2E tests: validation error handling (J4) — empty forms, invalid PESEL, bad dates, zero amounts. [REQ-006, REQ-010, REQ-014, REQ-018, REQ-022, REQ-027, REQ-031, REQ-035, REQ-039, REQ-043, REQ-047, REQ-052]

**9.5** E2E tests: reports (J5) — verify columns and data aggregation. [REQ-049, REQ-050, REQ-051]

**9.6** E2E test: full reservation workflow (J1) — address → client → payment → reservation → room assignment. [REQ-004–011, REQ-020–028, REQ-045–048]

**9.7** Fix RoomXReservation validator bug (checks reservation twice, skips room — per t5-architect integration risks). [REQ-047]

### Tasks

- [ ] T055 [Plan:9.1] Set up Playwright in reservation-web/e2e/: playwright.config.ts, test-helpers.ts (API-based data setup/teardown), package.json scripts
- [ ] T056 [Plan:9.2] Write Playwright navigation.spec.ts: verify sidebar nav, all 17 routes load, page titles match, active route highlighting
- [ ] T057 [Plan:9.3] Write Playwright CRUD specs for simple entities: address.spec.ts, reservation-status.spec.ts, payment-method.spec.ts, room-status.spec.ts, room-type.spec.ts
- [ ] T058 [Plan:9.3] Write Playwright CRUD specs for dependent entities: client.spec.ts, payment.spec.ts, room.spec.ts, reservation.spec.ts, rate.spec.ts, room-reservation.spec.ts
- [ ] T059 [Plan:9.4] Write Playwright validation.spec.ts: empty form submission, PESEL length, date range, zero amounts, all 12 validation REQs
- [ ] T060 [Plan:9.5] Write Playwright reports.spec.ts: verify columns, aggregation, ≥3 filter for client reservations
- [ ] T061 [Plan:9.6] Write Playwright full-workflow.spec.ts: address → client → payment → reservation → room assignment end-to-end
- [ ] T062 [Plan:9.7] Fix RoomXReservationValidator: add room != null check [Source: src/main/java/com/danielmichalski/reservations/domain/room/validation/RoomXReservationValidator.java]

---

## Project Structure

### Backend additions (in existing project)
```
src/main/java/com/danielmichalski/reservations/
├── web/                              ← NEW package
│   ├── WebConfig.java                ← CORS
│   ├── GlobalExceptionHandler.java   ← @ControllerAdvice
│   ├── dto/ErrorResponse.java
│   ├── util/DateConverter.java
│   ├── address/
│   │   ├── AddressController.java
│   │   └── dto/ (AddressRequest, AddressResponse)
│   ├── client/
│   ├── payment/
│   ├── reservation/
│   ├── room/
│   ├── rate/
│   └── report/
│       ├── ReportController.java
│       └── dto/ (3 report response DTOs)
src/main/resources/
├── application-web.yml               ← NEW profile config
src/test/java/com/danielmichalski/reservations/web/
├── (11 controller test classes + 1 report test class)
```

### Frontend (new project)
```
reservation-web/                       ← NEW Angular CLI project
├── src/app/
│   ├── app.component.ts (shell + sidenav)
│   ├── app.routes.ts
│   ├── core/services/api-error.interceptor.ts
│   ├── shared/components/ (confirm-dialog, validation-errors)
│   ├── shared/pipes/ (date-format)
│   └── features/ (11 CRUD features + 3 reports + home + forms-hub + reports-hub)
├── e2e/ (Playwright tests)
├── proxy.conf.json
└── angular.json
```

---

## Requirement Mapping

| REQ ID | Description | Plan Items | Implementation Evidence |
|--------|-------------|------------|------------------------|
| REQ-001 | Main landing page with nav to Forms/Reports | 2.3, 2.4 | AppComponent, HomeComponent, app.routes.ts |
| REQ-002 | Forms hub page listing 11 data management links | 2.3, 2.5 | FormsHubComponent, sidebar nav, forms.routes.ts |
| REQ-003 | Reports hub page listing 3 report links | 2.3, 2.5 | ReportsHubComponent, sidebar nav, reports.routes.ts |
| REQ-004 | Address table display | 3.1 | AddressController GET, AddressListComponent |
| REQ-005 | Address add form | 3.1 | AddressController POST, AddressFormDialogComponent |
| REQ-006 | Address validation (all fields non-empty) | 3.1 | AddressRequest @NotBlank, Angular Validators.required |
| REQ-007 | Address remove | 3.1 | AddressController DELETE, AddressListComponent.remove() |
| REQ-008 | Client table display | 4.1, 4.2 | ClientController GET, ClientListComponent |
| REQ-009 | Client add with address dropdown | 4.1, 4.2 | ClientController POST, ClientFormDialogComponent |
| REQ-010 | Client validation (PESEL 11 chars) | 4.1, 4.2 | ClientRequest @Size(11,11), Angular validators |
| REQ-011 | Client remove | 4.1, 4.2 | ClientController DELETE, ClientListComponent.remove() |
| REQ-012 | Reservation Status table | 3.2 | ReservationStatusController GET, list component |
| REQ-013 | Reservation Status add | 3.2 | ReservationStatusController POST, form-dialog |
| REQ-014 | Reservation Status validation | 3.2 | @NotBlank, Validators.required |
| REQ-015 | Reservation Status remove | 3.2 | ReservationStatusController DELETE |
| REQ-016 | Payment Method table | 3.3 | PaymentMethodController GET, list component |
| REQ-017 | Payment Method add | 3.3 | PaymentMethodController POST, form-dialog |
| REQ-018 | Payment Method validation | 3.3 | @NotBlank, Validators.required |
| REQ-019 | Payment Method remove | 3.3 | PaymentMethodController DELETE |
| REQ-020 | Payment table (formatted date) | 5.1, 5.2 | PaymentController GET, PaymentListComponent + DateFormatPipe |
| REQ-021 | Payment add (dropdown + date picker) | 5.1, 5.2 | PaymentController POST, PaymentFormDialogComponent |
| REQ-022 | Payment validation (value > 0, date required) | 5.1, 5.2 | PaymentRequest @Min(1) @NotNull, Angular validators |
| REQ-023 | Payment remove | 5.1, 5.2 | PaymentController DELETE |
| REQ-024 | Reservation table (7 columns) | 7.1, 7.2 | ReservationController GET, ReservationListComponent |
| REQ-025 | Reservation add (3 dropdowns + 2 date pickers) | 7.1, 7.2 | ReservationController POST, ReservationFormDialogComponent |
| REQ-026 | Reservation Date auto-set to current date | 7.1 | ReservationController.create() sets LocalDate.now() |
| REQ-027 | Reservation validation (cross-field dates, amount > 0) | 7.1, 7.2 | Custom @ValidDateRange, Angular cross-field validator |
| REQ-028 | Reservation remove | 7.1, 7.2 | ReservationController DELETE |
| REQ-029 | Room Status table | 3.4 | RoomStatusController GET, list component |
| REQ-030 | Room Status add (2 fields) | 3.4 | RoomStatusController POST, form-dialog |
| REQ-031 | Room Status validation | 3.4 | @NotBlank on both fields |
| REQ-032 | Room Status remove | 3.4 | RoomStatusController DELETE |
| REQ-033 | Room Type table | 3.5 | RoomTypeController GET, list component |
| REQ-034 | Room Type add (text + multiplier 1–10) | 3.5 | RoomTypeController POST, form-dialog |
| REQ-035 | Room Type validation (multiplier > 0) | 3.5 | @Min(1) @Max(10), Angular validators |
| REQ-036 | Room Type remove | 3.5 | RoomTypeController DELETE |
| REQ-037 | Room table | 6.1, 6.2 | RoomController GET, RoomListComponent |
| REQ-038 | Room add (dropdown + number 1–5) | 6.1, 6.2 | RoomController POST, RoomFormDialogComponent |
| REQ-039 | Room validation (status, people > 0, description) | 6.1, 6.2 | RoomRequest validation annotations, Angular validators |
| REQ-040 | Room remove | 6.1, 6.2 | RoomController DELETE |
| REQ-041 | Rate table | 7.3, 7.4 | RateController GET, RateListComponent |
| REQ-042 | Rate add (2 dropdowns + rate) | 7.3, 7.4 | RateController POST, RateFormDialogComponent |
| REQ-043 | Rate validation (both selected, rate > 0) | 7.3, 7.4 | RateRequest validation, Angular validators |
| REQ-044 | Rate remove | 7.3, 7.4 | RateController DELETE |
| REQ-045 | Room×Reservation table | 7.5, 7.6 | RoomReservationController GET, list component |
| REQ-046 | Room×Reservation add (2 dropdowns + price) | 7.5, 7.6 | RoomReservationController POST, form-dialog |
| REQ-047 | Room×Reservation validation (price > 0) | 7.5, 7.6, 9.7 | Validation + bug fix in validator |
| REQ-048 | Room×Reservation remove | 7.5, 7.6 | Composite key DELETE |
| REQ-049 | Client Reservations report (≥3 filter) | 8.1, 8.2 | ReportController GET, ClientReservationsReportComponent |
| REQ-050 | Payment Methods report (counts) | 8.1, 8.2 | ReportController GET, PaymentMethodsReportComponent |
| REQ-051 | Room Statuses report (counts) | 8.1, 8.2 | ReportController GET, RoomStatusesReportComponent |
| REQ-052 | Validation errors displayed with clear messages | 1.3, 2.6, 2.7 | GlobalExceptionHandler, ValidationErrorsComponent, ApiErrorInterceptor |
| REQ-053 | Consistent date formatting | 1.5, 2.6 | Jackson config, DateFormatPipe |
| REQ-054 | Dropdowns populated from live data | 4.2, 5.2, 6.2, 7.2, 7.4, 7.6 | All form-dialog components load dropdowns via service.findAll() |
| REQ-055 | Table refresh after add/remove | 2.6, all phases | afterClosed() → loadData() pattern in all list components |
| REQ-056 | Application accessible via web browser | 1.1, 1.2, 2.1, 2.2 | Spring Boot web starter, Angular CLI project, proxy config |
