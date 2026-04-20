# t22 — Conformance Review Report

**Generated**: 2026-04-19T17:02:00Z
**Reviewer**: teamlead
**Inputs**: t1-constitution, t3-pm-spec, t7-testing-strategy, t8-plan-gate, t19-architect-review, t20-security, t21.4-tester-report

---

## Verdict

```
verdict: FAIL
findings: 1 CRITICAL, 3 HIGH, 2 MEDIUM, 2 LOW
reason: Constitution Principle V violated — zero browser-level E2E tests exist. All Playwright tests are API-level only.
```

---

## 1. Backend Integration Tests — CONFORMANT ✅

### Strategy Requirement (t7 §3.1)
> "Integration (API): Spring MockMvc + @SpringBootTest + @AutoConfigureMockMvc — All 36 REST endpoints: GET/POST/DELETE, validation errors (400), constraint violations (409)"

### Evidence

| Test Category | Files | Tests | Status |
|--------------|-------|-------|--------|
| Controller tests (MockMvc) | 12 | 92 | ALL PASS |
| Integration tests (full context) | 4 | 26 | ALL PASS |
| **Total** | **16** | **118** | **ALL PASS** |

### Controller Coverage

| Controller | Test File | Tests | Status |
|-----------|-----------|-------|--------|
| AddressController | AddressControllerTest | 7 | ✅ |
| ClientController | ClientControllerTest | 8 | ✅ |
| PaymentController | PaymentControllerTest | 8 | ✅ |
| PaymentMethodController | PaymentMethodControllerTest | 7 | ✅ |
| RateController | RateControllerTest | 9 | ✅ |
| ReportController | ReportControllerTest | 6 | ✅ |
| ReservationController | ReservationControllerTest | 10 | ✅ |
| ReservationStatusController | ReservationStatusControllerTest | 7 | ✅ |
| RoomController | RoomControllerTest | 8 | ✅ |
| RoomReservationController | RoomReservationControllerTest | 8 | ✅ |
| RoomStatusController | RoomStatusControllerTest | 7 | ✅ |
| RoomTypeController | RoomTypeControllerTest | 7 | ✅ |

All 12 expected controller test classes exist per strategy §5.1. Surefire reports present at `target/surefire-reports/`.

### Integration Test Coverage

| Test | Tests | Status |
|------|-------|--------|
| AddressIntegrationTest | 5 | ✅ |
| ClientIntegrationTest | 6 | ✅ |
| ReservationWorkflowIntegrationTest | 5 | ✅ |
| RoomAndRateIntegrationTest | 10 | ✅ |

**Verdict for backend tier**: ✅ CONFORMANT — all strategy requirements met.

---

## 2. Playwright E2E Tests — NON-CONFORMANT ❌

### Strategy Requirement (t7 §3.1)
> "Browser E2E: Playwright (TypeScript) — All 5 critical journeys **rendered in browser**: navigation, form dialogs, table rendering, validation messages, snackbars"

### Strategy Requirement (t7 §4.2)
> "Tests start against `http://localhost:4200` (Angular dev server proxying to :8080). Backend started before test run."

### Actual State

**All 17 Playwright tests use `APIRequestContext` (HTTP API calls) — zero browser interactions.**

Evidence:
- `grep -rn "page\.\|goto\|click\|fill\|locator"` across all 3 spec files: **0 matches**
- `grep -rn "APIRequestContext\|api\.get\|api\.post"` across all 3 spec files: **20+ matches**
- `playwright.config.ts` baseURL: `http://localhost:8080` (backend directly, not `http://localhost:4200`)
- No `page.goto()`, no `page.click()`, no `page.fill()`, no `page.locator()` anywhere in test code

### What This Means

The Playwright test suite is effectively a second set of REST API integration tests, duplicating what MockMvc already covers from a different angle. The Angular SPA — components, routing, form dialogs, table rendering, snackbar notifications, Material UI interactions — has **zero automated verification**.

### Spec File Coverage vs Strategy

| Strategy §5.2 Required | Actual | Status |
|------------------------|--------|--------|
| navigation.spec.ts | Missing | ❌ |
| address.spec.ts | Present (API-level) | ⚠️ API only |
| client.spec.ts | Present (API-level) | ⚠️ API only |
| reservation.spec.ts | Missing | ❌ |
| reservation-status.spec.ts | In rooms-and-reports.spec.ts (API-level) | ⚠️ API only |
| payment.spec.ts | Missing | ❌ |
| payment-method.spec.ts | In rooms-and-reports.spec.ts (API-level) | ⚠️ API only |
| room.spec.ts | In rooms-and-reports.spec.ts (API-level) | ⚠️ API only |
| room-status.spec.ts | In rooms-and-reports.spec.ts (API-level) | ⚠️ API only |
| room-type.spec.ts | In rooms-and-reports.spec.ts (API-level) | ⚠️ API only |
| rate.spec.ts | In rooms-and-reports.spec.ts (API-level) | ⚠️ API only |
| room-reservation.spec.ts | Missing | ❌ |
| validation.spec.ts | Missing (partial in other specs) | ❌ |
| reports.spec.ts | Partial in rooms-and-reports.spec.ts | ⚠️ Incomplete |
| full-workflow.spec.ts | Missing | ❌ |

### Critical Journey Coverage

| Journey | Priority | Strategy Requirement | Actual | Verdict |
|---------|----------|---------------------|--------|---------|
| J1: Full Reservation Workflow | P1 | Playwright browser test | Not tested (curl only in t21.4) | ❌ FAIL |
| J2: Navigation & Page Access | P1 | Playwright browser test | Not tested at all | ❌ FAIL |
| J3: CRUD Lifecycle per Module | P1 | Playwright browser test | 8/11 entities via API-level Playwright | ⚠️ PARTIAL (API only) |
| J4: Validation Error Handling | P1 | Playwright browser test | 3/12 scenarios via API-level Playwright | ⚠️ PARTIAL (API only) |
| J5: Reports | P2 | Playwright browser test | 1/3 reports via API (2 blocked by stale comment) | ⚠️ PARTIAL |

---

## 3. Security Remediation — CONFORMANT ✅

| Finding | Severity | Remediation | Status |
|---------|----------|-------------|--------|
| SEC-01: H2 console enabled | HIGH | t20.1: `h2.console.enabled: false` in application-web.yml | ✅ FIXED |
| SEC-02: CORS config | MEDIUM | t20.1: externalized origins, added PUT, restricted headers | ✅ FIXED |
| SEC-03: PII exposure | MEDIUM | Deferred (auth out of scope) | ✅ Acknowledged |
| SEC-04: Swagger UI | MEDIUM | Deferred (production profile TBD) | ✅ Acknowledged |
| SEC-05–09 | LOW/INFO | Deferred or N/A | ✅ Acknowledged |

---

## 4. Architecture Review — CONFORMANT ✅

Per t19-architect-review:
- All 12 controllers match API contracts ✅
- DTO pattern consistent (records, request/response) ✅
- Package structure matches spec ✅
- Angular project structure matches spec ✅
- CORS configuration correct ✅
- Spring profile `web` correct ✅
- Error handling aligned ✅

Known issues (non-blocking):
- RoomXReservationRepository PK type parameter wrong (LOW, no runtime impact)
- Missing cross-field date validation on ReservationRequest (LOW)

---

## 5. Configuration Consistency — CONFORMANT ✅

| Config Source | Backend Address | Frontend Address | Consistent |
|-------------|-----------------|------------------|:---:|
| application-web.yml | port 8080 (implicit) | CORS: `http://localhost:4200` | ✅ |
| proxy.conf.json | target: `http://localhost:8080` | — | ✅ |
| playwright.config.ts | baseURL: `http://localhost:8080` | — | ⚠️ (API tests bypass Angular) |

Note: Playwright config pointing to `:8080` is consistent with API-level testing but inconsistent with strategy requirement to test against `:4200`.

---

## 6. Findings

### F-01 [CRITICAL] — Zero Browser-Level E2E Tests

**Constitution Principle V violated**: "Integration tests at the API layer and E2E tests at the browser layer are required per module before the module is considered done."

All 17 Playwright tests use `APIRequestContext` (HTTP-level). No browser was launched. No Angular component, route, dialog, table, or snackbar was tested through browser rendering. The Angular SPA could have completely broken rendering and all Playwright tests would still pass.

**Constitution Violation = CRITICAL** (per governance rules)

**Remediation**: Tester must rewrite E2E specs to use `page.goto()`, `page.click()`, `page.fill()`, `page.locator()` against `http://localhost:4200` (Angular dev server). Tests must verify:
- Angular components render in the browser
- Navigation/routing works
- Form dialogs open, accept input, and submit
- Tables display data with correct columns
- Validation error messages appear in the UI
- Snackbar/toast notifications display

**Owner**: tester

---

### F-02 [HIGH] — Critical Journey J1 (Full Workflow) Not Automated

The highest-priority journey — create address → create client → create payment → create reservation → assign room — has no automated test. Manual curl verification in t21.4 is not reproducible or CI-capable.

**Remediation**: Create `full-workflow.spec.ts` as a browser-level Playwright test.
**Owner**: tester

---

### F-03 [HIGH] — Critical Journey J2 (Navigation) Untested

No test verifies that the Angular SPA loads, the sidebar renders, routes navigate correctly, or page titles match. REQ-001, REQ-002, REQ-003 have zero E2E verification.

**Remediation**: Create `navigation.spec.ts` as a browser-level test.
**Owner**: tester

---

### F-04 [HIGH] — Payment and Reservation E2E Specs Missing

Payment CRUD (REQ-020–023) and reservation CRUD (REQ-024–028) have no Playwright specs. Both were verified via manual curl only. Room-reservation POST/DELETE (REQ-046–048) also untested in E2E.

**Remediation**: Create `payment.spec.ts`, `reservation.spec.ts`, `room-reservation.spec.ts` as browser-level tests.
**Owner**: tester

---

### F-05 [MEDIUM] — Stale BUG-02 Comment in rooms-and-reports.spec.ts

Lines ~186–188 of `rooms-and-reports.spec.ts` contain a comment stating payment-methods and room-statuses reports are "BLOCKED" by BUG-02. BUG-02 was fixed in t21.3 and confirmed fixed in t21.4. The report assertions were never added.

**Remediation**: Remove stale comment, add report assertions for `/api/reports/payment-methods` and `/api/reports/room-statuses`.
**Owner**: tester

---

### F-06 [MEDIUM] — Validation Journey J4 Incomplete

Strategy requires 12 validation scenarios tested in E2E (one per REQ with validation). Only 3 are tested: address empty fields, PESEL length, room-type multiplier. Remaining 9 scenarios are covered by MockMvc but not at the E2E tier.

**Remediation**: Extend browser-level E2E tests to cover all 12 validation scenarios from J4.
**Owner**: tester

---

### F-07 [LOW] — Playwright baseURL Inconsistent with Strategy

`playwright.config.ts` uses `baseURL: 'http://localhost:8080'` (backend). Strategy §4.2 specifies tests run against `http://localhost:4200` (Angular dev server). This confirms the tests bypass the Angular SPA entirely.

**Remediation**: Update to `http://localhost:4200` when browser-level tests are implemented.
**Owner**: tester

---

### F-08 [LOW] — Missing fromDate < toDate Cross-Field Validation

Per t19 architect review (§10): `ReservationRequest` lacks cross-field validation for `fromDate < toDate` (REQ-027). Both backend and Angular form should enforce this.

**Remediation**: Add `@AssertTrue` or custom validator to `ReservationRequest`.
**Owner**: backend

---

## 7. Conformance Matrix

| Strategy Requirement | Reference | Status | Finding |
|---------------------|-----------|--------|---------|
| MockMvc tests for all 12 controllers | t7 §5.1 | ✅ PASS | — |
| 36 endpoints covered (GET/POST/DELETE/400/409) | t7 §3.1 | ✅ PASS | — |
| Playwright browser E2E for J1–J5 | t7 §3.1 | ❌ FAIL | F-01 |
| 16 Playwright spec files | t7 §5.2 | ❌ FAIL | F-02–F-04 |
| Tests against localhost:4200 | t7 §4.2 | ❌ FAIL | F-07 |
| Test data isolation | t7 §4.2 | ✅ PASS | Each test creates/cleans own data |
| Integration test data via Liquibase | t7 §4.1 | ✅ PASS | CSV-seeded test data used |
| SEC-01 remediated | t20 | ✅ PASS | — |
| SEC-02 remediated | t20 | ✅ PASS | — |
| Architecture review PASS | t19 | ✅ PASS | — |
| Config consistency | t1 | ✅ PASS | — |

---

## 8. Remediation Path

To convert this FAIL to PASS, the tester must:

1. **Rewrite all Playwright specs to use browser mode** (`page.goto()`, `page.click()`, `page.fill()`) instead of `APIRequestContext`
2. **Update playwright.config.ts** baseURL to `http://localhost:4200`
3. **Add missing spec files**: `navigation.spec.ts`, `payment.spec.ts`, `reservation.spec.ts`, `room-reservation.spec.ts`, `validation.spec.ts`, `full-workflow.spec.ts`
4. **Fix stale BUG-02 comment** and add remaining report assertions
5. **Re-run full validation** and produce updated t21.x evidence

The backend role should:
6. **Add fromDate < toDate validation** to `ReservationRequest` (F-08)

---

## 9. What Passed

Despite the browser E2E gap, significant testing coverage exists:

- **118 backend tests** (MockMvc + integration) covering all 12 controllers with validation, conflict, and happy-path scenarios
- **17 Playwright API tests** covering CRUD lifecycle for 8 entity types + 1 report + validation scenarios
- **Manual curl verification** of payment and reservation CRUD (non-reproducible but confirms functionality)
- **All bugs found (BUG-01, BUG-02) were fixed and verified**
- **Security findings SEC-01 (HIGH) and SEC-02 (MEDIUM) remediated**
- **Architecture review passed** with only LOW findings
