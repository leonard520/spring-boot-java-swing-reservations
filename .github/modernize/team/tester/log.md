## [t21] Runtime validation — startup + integration + E2E

- **Discovery**: Production `Application.main()` fails with `ConflictingBeanDefinitionException` when running with `web` profile. The `@SpringBootApplication` scans both `ui.forms.*.controller.*` (Swing @Controller) and `web.*.Controller` (@RestController), causing bean name conflicts (e.g., both have `AddressController` → bean name `addressController`). Workaround: created test-only `WebTestApplication` class that excludes the `ui` package and the `Application` class from component scanning.

- **Discovery**: `PaymentEntity` has a field `private Long value;` without `@Column` annotation. The column name `value` is a reserved keyword in H2 (even in PostgreSQL compatibility mode). This breaks ALL Hibernate-generated SQL for the `payment` table — both SELECT and INSERT fail. Liquibase CSV seeding works because it uses direct SQL inserts, but JPA/Hibernate queries don't quote the column name. This cascades to: payment CRUD, reservation CRUD (FK to payment), room-reservation, and 2 of 3 report endpoints.

- **Wrong assumption**: Initially thought `@ComponentScan(excludeFilters = @Filter(REGEX, ...))` on the test config would prevent the production `Application.class` from being discovered and processed. It doesn't — `Application` is in the scanned base package and gets processed as a config class with its own component scan. Must explicitly exclude `Application.class` via `ASSIGNABLE_TYPE` filter.

- **Wrong assumption**: Thought the `value` keyword issue only affected INSERT — it affects ALL SQL operations (SELECT, INSERT, UPDATE, DELETE) because Hibernate doesn't quote column names by default.

## [t21.2] Re-validation after BUG-01 + BUG-02 fixes

- **BUG-01 FIXED**: Production `Application.main()` now starts cleanly with `--spring.profiles.active=web`. The three-layer fix (17 Swing controllers with `@Profile("!web")`, `@ComponentScan` exclusion for UI package, new `SwingUiConfig.java`) works correctly.

- **BUG-02 NOT FIXED**: The `@Column(name = "\"value\"")` annotation generates lowercase quoted SQL `"value"`, but H2 stores unquoted identifiers as UPPERCASE `VALUE`. Quoted identifier lookup in H2 is case-sensitive, so `"value"` ≠ `VALUE`. This is a subtle H2 behavior: quoting changes the name to case-sensitive matching but doesn't change the stored name.

- **Key insight**: The 118 `mvn test` passing is misleading for BUG-02. The payment integration test only tests validation (400 response before DB query). No test actually exercises SELECT/INSERT on the `payment` table. The test file even has a comment on line 166 saying `// BLOCKED by H2 "value" keyword bug` — this comment was left from t21 and was never addressed in t21.1.

- **Correct fix for BUG-02**: Either `@Column(name = "\"VALUE\"")` (uppercase to match H2 storage) or rename the column entirely to avoid reserved words (e.g., `payment_value` in both Liquibase and entity).

- Conventions consumed: (none)
- Convention touches: created=[], patched=[]

- **Technique**: For integration tests, `@SpringBootTest(classes = WebIntegrationTestConfig.class) + @AutoConfigureMockMvc + @Transactional` provides full context with auto-rollback. Test data isolation via `@Transactional` rollback is cleaner than manual cleanup.

- **Technique**: Playwright API testing mode (`playwright.request.newContext()`) is excellent for E2E API tests — fast (17 tests in 660ms), parallel workers, proper HTTP client. No browser needed for API-only validation.

- Conventions consumed: (none)
- Convention touches: created=[], patched=[]

## [t21.4] Final re-validation after BUG-02 column rename fix

- **BUG-02 CONFIRMED FIXED**: Column rename `value` → `payment_value` fully resolves the H2 reserved keyword issue. All previously failing endpoints now return HTTP 200 with correct data.

- **Key verification**: Payment CRUD fully exercised at runtime — POST returns 201 (creates with correct FK resolution), GET returns all 10 seeded + created records, DELETE returns 200. Reservation CRUD similarly verified (POST 201, DELETE 200, 15 seeded records).

- **All 3 reports working**: payment-methods (3 records), room-statuses (3 records), client-reservations (2 records). Previously 2/3 were broken due to payment table join failures.

- **No regressions**: All 118 Maven tests pass (0 failures). All 17 Playwright E2E tests pass (569ms). All 13 previously-working endpoint groups still return 200.

- **Remaining gaps** (non-blocking): Playwright suite doesn't yet include payment.spec.ts or reservation.spec.ts — these CRUD paths were verified via curl but should be added for full automated coverage in future.

- Conventions consumed: (none)
- Convention touches: created=[], patched=[]

## [t22.1] Browser E2E tests for Angular SPA

- **Discovery**: Angular Material snackbars have a ~3s duration + exit animation. When running CRUD create-then-delete flows quickly, the first snackbar's exit animation overlaps with the second snackbar appearing, causing `strict mode violation` when asserting on `mat-snack-bar-container`. Solution: wait for the create snackbar to become hidden before proceeding to delete.

- **Discovery**: `hasText` filter in Playwright matches as substring — "Reservations" matches both "Reservations" and "Room Reservations" nav items. Use `a[mat-list-item][href="/forms/reservations"]` (href selector) for exact matching instead of text filters.

- **Technique**: For Angular Material apps, `formcontrolname` attribute selectors are reliable for targeting form fields inside `mat-dialog-container`. The pattern `dialog.locator('input[formcontrolname="field"]').fill(...)` is robust.

- **Technique**: The `app-data-table` shared component uses `mat-table` with `mat-header-cell` and `mat-row` directives — these are the stable selectors for table assertions. `tr[mat-row]` counts data rows, `th[mat-header-cell]` filters column headers.

- **Key insight**: The `browser-e2e` project must use `devices['Desktop Chrome']` to get proper viewport/UA settings. Without it, the responsive layout might show mobile mode (sidenav overlay instead of side mode) which changes test interaction patterns.

- Conventions consumed: (none)
- Convention touches: created=[], patched=[]
