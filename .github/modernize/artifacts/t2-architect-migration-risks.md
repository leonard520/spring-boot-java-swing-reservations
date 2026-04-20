# Migration Risks

## Overall Assessment: MEDIUM-HIGH

Business logic is simple and cleanly layered (facilitating reuse), but the Swing UI layer is tightly coupled to domain entities, and zero test coverage creates regression vulnerability. The primary challenge is building a REST API + Angular frontend, not extracting complex logic.

## Module Risk Ratings

| Module | Risk | LOC | Key Issues | Extractability |
|--------|------|-----|-----------|----------------|
| Address | LOW | ~45 | None — trivial CRUD | Trivial |
| Client | MEDIUM | ~90 | Custom JPQL query returns Object[][] with magic indices | Straightforward (needs DTO) |
| Payment | LOW | ~50 | None — trivial CRUD | Trivial |
| PaymentMethod | LOW | ~40 | None — trivial CRUD | Trivial |
| Rate | LOW | ~40 | None — trivial CRUD | Trivial |
| Room | LOW | ~35 | None — trivial CRUD | Trivial |
| RoomType | LOW | ~30 | None — trivial CRUD | Trivial |
| RoomStatus | LOW | ~30 | None — trivial CRUD | Trivial |
| ReservationStatus | LOW | ~25 | None — trivial CRUD | Trivial |
| Reservation | HIGH | ~65 | Date validation coupling, 7 interdependent fields, defensive date copying | Requires careful DTO design |
| RoomXReservation | MEDIUM | ~25 | Composite PK, missing business rules (no double-booking prevention visible) | Investigate constraints |
| **Swing UI (all)** | **CRITICAL** | **~9K** | Direct entity construction, event-driven logic, modal state | Complete rewrite |
| **Reports** | **MEDIUM** | **~1.5K** | JPQL → Object[][] parsing, magic index constants | Translate to typed DTOs |

## Critical Risk Areas

### 1. Zero Test Coverage (CRITICAL)
- No `src/test/` directory exists
- No test dependencies in pom.xml (no JUnit, Mockito, Spring Test)
- **Impact**: Cannot validate behavioral correctness during migration
- **Mitigation**: Write API integration tests as REST controllers are built

### 2. UI-Domain Coupling (CRITICAL)
- **12 form panels** call entity constructors directly
- **10 table models** extract entity fields via getter + column index
- **12 combo box models** hold full entity object references
- **Impact**: No DTO abstraction exists; everything flows through JPA entities
- **Mitigation**: Build DTO layer as part of REST API; Angular uses DTOs, never entities

### 3. Reservation Date Handling (HIGH)
- `ReservationEntity` uses `java.util.Date` with defensive copying (`new Date(date.getTime())`)
- Validator checks `fromDate.after(toDate)` — business rule embedded in validator
- `ReservationFormPanel` uses jcalendar `JDateChooser` for date input
- Amount field parses text silently: `Long.parseLong(amountTF.getText())` — `NumberFormatException` risk
- **Impact**: Date logic must be preserved exactly in both Angular forms and backend validation
- **Mitigation**: Use `LocalDate`/`LocalDateTime` in REST DTOs; validate in controller layer with Bean Validation

### 4. Missing Authentication (MEDIUM)
- No Spring Security, no auth layer, no user management
- Desktop app assumes single implicit user
- **Impact**: Web app requires multi-user auth from scratch
- **Mitigation**: Add Spring Security with JWT; scope for t5 architecture design

### 5. RoomXReservation Constraints (MEDIUM)
- Junction table exists but no visible double-booking prevention
- No capacity constraint enforcement in code (only DB composite PK prevents duplicate room+reservation)
- **Impact**: May need to add business rules that were implicitly handled by single-user desktop UX
- **Mitigation**: Document constraint gaps; decide in architecture phase whether to add server-side checks

## Swing Patterns That Don't Transfer

| Swing Pattern | Angular Equivalent | Migration Complexity |
|--------------|-------------------|---------------------|
| Modal JDialog with form | Angular Material dialog or routed form page | Medium |
| JTable with entity list | Angular data table with HTTP-bound data source | Medium |
| JComboBox with entity objects | `<select>` with ID binding + display pipe | Low |
| ActionListener lambdas | Angular `(click)` handlers + service calls | Low |
| @PostConstruct UI init | `ngOnInit()` lifecycle hook | Low |
| SwingUtilities.invokeLater | Zone.js automatic change detection | N/A (automatic) |
| Entity construction in forms | HTTP POST with DTO JSON body | Medium |
| Form validation → JOptionPane | Reactive form validators + template errors | Medium |

## Risk by Phase

### Phase 1: Backend API (LOW risk)
Service + repository layer is clean and reusable. Adding `@RestController` + DTO + mapping is mechanical.

### Phase 2: Angular Scaffolding (LOW risk)
Standard Angular CLI project with module-per-domain structure. No novelty.

### Phase 3: Form Implementation (MEDIUM risk)
Reservation form has 7 fields with cross-field validation and 3 entity-reference dropdowns. Other forms are simpler (3-6 fields).

### Phase 4: Reports (MEDIUM risk)
Custom JPQL queries need proper DTO projections. Currently returns Object[][] with magic index parsing.

### Phase 5: Integration (HIGH risk)
No test suite to catch regressions. End-to-end validation depends on new Playwright tests covering all flows.
