## [t3] Feature inventory for Swing-to-Angular rewrite

- Application has exactly 11 CRUD forms, 3 reports, 2 navigation hubs — more forms than expected (roomxreservation junction entity has its own form)
- All forms follow identical pattern: table view + add dialog + remove button. No edit/update capability exists in any form.
- Reports use native JPA queries with GROUP BY / HAVING — not simple findAll. Client report filters to ≥3 reservations.
- RoomXReservation uses an embedded composite PK (RoomXReservationPK) which is unusual — will need special handling in REST API.
- Reservation auto-sets reservationDate to current date on creation — this is a hidden behavior not obvious from the entity alone.
- Room Type multiplier range is 1–10 via JSpinner; Room numberOfPeople range is 1–5 — these UI constraints are not in the entity annotations, only in the Swing view code.
- All validators follow the same pattern: ValidationSupport base class, return Optional<ValidationError>. Consistent and complete.
- Database has audit triggers (client_history, address_history) for PostgreSQL only — these are invisible to the UI and don't need Angular equivalents.
- 3 database views exist but are not directly consumed by any Swing UI — they may be legacy artifacts.
- Conventions consumed: (none)
- Convention touches: created=[], patched=[]

## [t23] Feature Parity Sign-off

- Verified all 56 requirements (REQ-001→REQ-056) against implemented Angular + REST API code
- 55/56 PASS, 1 PARTIAL: REQ-027 missing `fromDate < toDate` cross-field validation
- The original Swing app's `ReservationValidator.java` enforced this check but the REST controller bypasses domain validators — it uses only DTO-level `@Valid` annotations
- Room×Reservation table shows a superset of specified columns (adds Capacity, Client, Dates) — this is acceptable as all required columns are present
- All 3 reports correctly implemented with server-side aggregation (JPQL GROUP BY / HAVING)
- Test evidence from t21.4 is comprehensive: 118 Maven tests + 17 Playwright E2E + 36 endpoint curl verification
- Key insight: When rewriting Swing→REST, domain validators are often bypassed because controllers use DTO validation (`@Valid @RequestBody`) instead of calling domain validator classes. Cross-field validations like date ranges get lost in translation.
- Conventions consumed: (none)
- Convention touches: created=[], patched=[]

## [t23.2] Re-run Feature Parity Sign-off After Date Validation Fix

- REQ-027 cross-field validation fix confirmed in both backend (`@AssertTrue isDateRangeValid()`) and frontend (`dateRangeValidator` FormGroup validator)
- Backend: null-safe — defers to `@NotNull`; clean implementation
- Frontend: compares raw date values with `>=`, sets `dateRangeInvalid` error key, shows inline `mat-error`
- Re-ran `ReservationControllerTest`: 13/13 pass including 3 new date range tests
- Re-ran `ng build`: success
- Final score: 56/56 PASS (100% feature parity). Previous PARTIAL on REQ-027 → PASS.
- No regressions detected — all other 55 requirements unchanged
- Conventions consumed: (none)
- Convention touches: created=[], patched=[]
