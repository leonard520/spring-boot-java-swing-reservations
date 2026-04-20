# Architecture Summary

## Architectural Patterns

### 1. Layered Architecture
Clear separation: UI → Service → Repository → Database. Each layer has single responsibility. No skip-layer calls (UI never accesses repositories directly).

### 2. Domain-Driven Package Structure
Each of the 6 domain packages (`address`, `client`, `payment`, `rate`, `reservation`, `room`) is a bounded context containing entity, repository, service (interface + impl), and validator. Sub-domains (e.g., `PaymentMethod` within `payment`, `RoomStatus`/`RoomType`/`RoomXReservation` within `room`) are nested.

### 3. MVC Pattern (Swing UI)
- **Model**: `DefaultTableModel<T>` subclasses + `DefaultAbstractComboBoxModel<T>` subclasses
- **View**: JFrame/JDialog/JPanel Swing components
- **Controller**: Spring `@Controller` beans extending `AbstractFrameController`

### 4. Service Layer Pattern
All services: interface + implementation pair. Transactional boundaries via custom annotations (`@TransactionalWrite`, `@TransactionalReadOnly`). IoC via constructor injection.

### 5. Repository Pattern
Spring Data JPA `JpaRepository<Entity, Long>` interfaces. Only one custom query: `ClientRepository.getClientReservationsCount()` using JPQL. All others use inherited CRUD methods.

### 6. Validator Pattern
Generic `Validator<K>` interface → `ValidationSupport` abstract base → 11 domain validators. Returns `Optional<ValidationError>` (not exceptions). Validators are injected into UI controllers.

### 7. DTO Pattern (Reports Only)
Three Java `record` types for aggregated report data. Not used for CRUD — forms construct entities directly.

## Inter-Module Dependencies

```
reservation → client, payment, reservationStatus
roomXReservation → room, reservation
rate → room, roomType
room → roomStatus
client → address
payment → paymentMethod
```

**Dependency depth**: Maximum 3 hops (roomXReservation → reservation → client → address).
**Circular dependencies**: None detected.

## Coupling Assessment

### Tight Coupling (UI ↔ Domain)
- **12 form panels** construct domain entities directly via constructors (no DTO intermediary)
- **10 table models** extract entity fields by direct getter calls with column index mapping
- **12 combo box models** store full entity references (not IDs)
- **11 controllers** call service.save(entity) and validator.validate(entity) inline

### Loose Coupling (Domain Internals)
- Services depend only on their own repository + validator
- Validators depend only on their entity type
- Repositories are interface-only (Spring Data generates implementations)
- No cross-service calls (e.g., ReservationService doesn't call ClientService)

### Key Architectural Decision: No REST API
The application has **zero HTTP endpoints**. Swing controllers call Spring services directly via DI. This means:
1. A complete REST API layer must be built for the Angular frontend
2. DTO request/response types must be created for all entities
3. Entity ↔ DTO mapping logic must be written
4. API validation (Spring `@Valid` + Bean Validation) must supplement existing validators

## Startup & Lifecycle

1. `Application.main()` → system L&F → Spring context (headless=false)
2. Liquibase runs migrations on H2 (PostgreSQL mode), loads test data
3. Spring creates all `@Controller`, `@Service`, `@Component` beans
4. `MainMenuController.prepareAndOpenFrame()` shows main menu on EDT
5. User navigates: MainMenu → Forms/Reports → Domain CRUD frames

## Code Quality Infrastructure

- **Checkstyle** (`code-rules/checkstyle/`): enforced in Maven build
- **PMD** (`code-rules/pmd/`): enforced in Maven build
- **Tests**: **NONE** (no src/test/ directory, no test dependencies in pom.xml)
