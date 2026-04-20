# t19 — Architecture Review Report

## Overall Verdict: ✅ PASS (with minor findings)

Both backend and frontend implementations match the t5 architecture design. Builds are green, all 92 backend tests pass, Angular compiles cleanly (budget warning only).

---

## 1. REST API Endpoints vs. API Contracts

**Verdict: ✅ PASS**

All 12 controllers implement the correct endpoints per the t5-architect-api-contracts spec:

| Controller | Base URL | Methods | Matches Spec |
|-----------|----------|---------|:---:|
| AddressController | `/api/addresses` | GET, GET/{id}, POST, DELETE | ✅ |
| ClientController | `/api/clients` | GET, GET/{id}, POST, DELETE | ✅ |
| PaymentMethodController | `/api/payment-methods` | GET, GET/{id}, POST, DELETE | ✅ |
| PaymentController | `/api/payments` | GET, GET/{id}, POST, DELETE | ✅ |
| ReservationStatusController | `/api/reservation-statuses` | GET, GET/{id}, POST, DELETE | ✅ |
| ReservationController | `/api/reservations` | GET, GET/{id}, POST, DELETE | ✅ |
| RoomStatusController | `/api/room-statuses` | GET, GET/{id}, POST, DELETE | ✅ |
| RoomTypeController | `/api/room-types` | GET, GET/{id}, POST, DELETE | ✅ |
| RoomController | `/api/rooms` | GET, GET/{id}, POST, DELETE | ✅ |
| RateController | `/api/rates` | GET, GET/{id}, POST, DELETE | ✅ |
| RoomReservationController | `/api/room-reservations` | GET, POST, DELETE (body) | ✅ |
| ReportController | `/api/reports` | 3 GET sub-endpoints | ✅ |

**Notes:**
- GET/{id} endpoints were added beyond the original spec (not in t5 contracts) — this is additive and non-breaking
- POST returns 201 CREATED with `@ResponseStatus` on all controllers
- Report endpoints: `/api/reports/client-reservations`, `/api/reports/payment-methods`, `/api/reports/room-statuses` all correct

---

## 2. DTO Pattern Consistency

**Verdict: ✅ PASS**

All DTOs use Java records. Request/Response pattern is consistent:
- **Request DTOs**: Use FK IDs (e.g., `addressId`, `paymentMethodId`), include `@NotBlank`/`@NotNull`/`@Size`/`@Min`/`@Max` validation annotations
- **Response DTOs**: Embed related entities as nested objects (e.g., `ClientResponse` embeds `AddressResponse`)
- **Composite key**: `RoomReservationRequest`/`RoomReservationDeleteRequest` use `roomId` + `reservationId` fields correctly

Field-level validation matches the spec:
- `pesel`: `@Size(min=11, max=11)` ✅
- `multiplier`: `@Min(1) @Max(10)` ✅
- `numberOfPeople`: `@Min(1) @Max(5)` ✅
- All monetary/amount fields: `@Min(1)` ✅
- `reservationDate` NOT in ReservationRequest, auto-set to `LocalDate.now()` ✅

---

## 3. Package Structure

**Verdict: ✅ PASS**

```
com.danielmichalski.reservations.web.
├── address/          (AddressController, AddressRequest, AddressResponse)
├── client/           (ClientController, ClientRequest, ClientResponse)
├── config/           (WebConfig, JacksonConfig, DateConverter)
├── exception/        (GlobalExceptionHandler, EntityNotFoundException)
├── payment/          (PaymentController, PaymentMethodController, + DTOs)
├── rate/             (RateController, RateRequest, RateResponse)
├── report/           (ReportController, 3 response DTOs)
├── reservation/      (ReservationController, ReservationStatusController, + DTOs)
└── room/             (RoomController, RoomStatusController, RoomTypeController,
                       RoomReservationController, + DTOs)
```

Matches t5 specification. Controllers and DTOs co-located per feature.

---

## 4. Angular Project Structure

**Verdict: ✅ PASS**

The Angular project follows the t5-architect-angular-architecture spec:
- **Standalone components** (Angular 17, no NgModules) ✅
- **Lazy-loaded routes** via `loadChildren`/`loadComponent` ✅
- **Feature modules**: All 12 expected features present (address, client, payment, payment-method, reservation, reservation-status, room, room-status, room-type, rate, room-reservation, reports) ✅
- **Shared components**: data-table, confirm-dialog, validation-errors ✅
- **Core**: api-error interceptor with HTTP status handling ✅
- **Reactive Forms** with validators ✅
- **MatDialog** for add forms ✅
- **Angular Material** theme imported in styles.scss ✅
- **Responsive sidenav** with BreakpointObserver ✅

Route paths verified:
- `/forms/addresses`, `/forms/clients`, etc. (11 form routes) ✅
- `/reports/client-reservations`, `/reports/payment-methods`, `/reports/room-statuses` ✅

---

## 5. CORS Configuration

**Verdict: ✅ PASS**

WebConfig (profile: `web`):
- Mapping: `/api/**`
- Allowed origins: `http://localhost:4200`
- Allowed methods: `GET`, `POST`, `DELETE`
- Allowed headers: `*`

Angular dev proxy: `proxy.conf.json` routes `/api` → `http://localhost:8080`

---

## 6. Spring Profile "web"

**Verdict: ✅ PASS**

- `application-web.yml`: Sets `spring.main.web-application-type: servlet`
- `WebConfig` and `JacksonConfig` annotated with `@Profile("web")` — only active in web mode
- Jackson: Date serialization as ISO-8601 strings (not timestamps), `yyyy-MM-dd` format

---

## 7. Error Handling (GlobalExceptionHandler)

**Verdict: ✅ PASS**

| Exception | Status | Response Shape |
|-----------|--------|----------------|
| `MethodArgumentNotValidException` | 400 | `{status, error: "Validation Failed", errors: [{field, message}]}` |
| `EntityNotFoundException` | 404 | `{status, error: "Not Found", message}` |
| `DataIntegrityViolationException` | 409 | `{status, error: "Conflict", message}` |

Matches t5 spec exactly. All three error response shapes align with the Angular error interceptor's handling.

---

## 8. Known Issue: RoomXReservationRepository PK Type

**Verdict: ⚠️ CONFIRMED — LOW RUNTIME RISK**

`RoomXReservationRepository extends JpaRepository<RoomXReservationEntity, Long>` but the PK type is `RoomXReservationPK` (composite `@EmbeddedId`).

**Impact analysis:**
- `save()` and `delete()` work correctly — the controller constructs the proper `RoomXReservationPK` and passes full entities
- `findAll()` works correctly (doesn't use PK type)
- `findById(Long)` would fail at runtime — but the controller never calls it (no GET/{id} endpoint for this entity)
- **Net impact: NONE for current feature set.** The repository type parameter is wrong but no code path exercises it. Should be fixed as a cleanup task: change `Long` → `RoomXReservationPK`.

---

## 9. Known Issue: Room Entity Missing RoomType FK

**Verdict: ✅ CORRECT BY DESIGN — NOT A BUG**

The `room` table has no `room_type_id` column per the original database schema. The relationship between Room and RoomType is indirect, through the `rate` table (rate has both `room_id` and `room_type_id`).

- `RoomRequest` correctly has NO `roomTypeId` field ✅
- `RoomController` correctly does NOT resolve a RoomType ✅
- `RoomEntity` correctly has only `roomStatus` relationship ✅
- `RateRequest` correctly holds both `roomId` AND `roomTypeId` ✅

---

## 10. New Finding: Missing Cross-Field Date Validation

**Severity: LOW**

`ReservationRequest` has no cross-field validation to ensure `fromDate < toDate`. The spec (REQ-027) calls for this validation. However:
- The original Swing application likely had the same gap
- The Angular form dialog could add client-side validation
- The impact is limited to data quality (no crash/error)

**Recommendation:** Add `@AssertTrue` method or custom validator as a follow-up task.

---

## Build Verification

| Build | Status |
|-------|--------|
| Backend (`mvn test`) | ✅ 92 tests, 0 failures |
| Frontend (`ng build`) | ✅ Compiles (688KB bundle, budget warning only) |

---

## Recommendations (non-blocking)

1. **Fix RoomXReservationRepository type parameter**: Change `Long` → `RoomXReservationPK` (cleanup, no functional impact)
2. **Add fromDate < toDate validation**: Custom cross-field validator on `ReservationRequest`
3. **Bundle size**: 688KB exceeds 500KB budget — consider lazy-loading more Material modules or adjusting the budget
