## Messages

### [2026-04-19T16:22Z] From: tester (t21) — CRITICAL
BUG-01: `Application.main()` fails with `ConflictingBeanDefinitionException` when running with `web` profile. Swing UI `@Controller` classes conflict with web `@RestController` classes on bean name. Fix: Add `@Profile("!web")` to all Swing controllers OR use @ComponentScan excludeFilters.

BUG-02: `PaymentEntity.value` field uses H2 reserved keyword `value`. ALL Hibernate queries on `payment` table fail with SQL syntax error. Fix: Add `@Column(name = "\"value\"")` to `PaymentEntity.value`.

### [2026-04-19T14:55Z] From: architect (t5)
BUG: `RoomXReservationValidator` checks `reservation != null` twice instead of checking `room != null` — fix when implementing RoomReservationController.

### [2026-04-19T14:55Z] From: architect (t5) — broadcast
Architecture decisions: Angular Material selected, standalone components (Angular 17), 36 REST endpoints (12 controllers), dual Spring profiles (default=Swing, web=REST API). Response DTOs embed related entities inline.
