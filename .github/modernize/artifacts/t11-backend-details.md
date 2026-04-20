# t11 — Lookup Data Backend: Detailed Changes

## Package Structure
```
com.danielmichalski.reservations.web.address/
    AddressController.java       — GET/POST/DELETE /api/addresses
    AddressRequest.java          — validation: @NotBlank + @Size on all fields
    AddressResponse.java         — maps from AddressEntity

com.danielmichalski.reservations.web.reservation/
    ReservationStatusController.java — GET/POST/DELETE /api/reservation-statuses
    ReservationStatusRequest.java    — validation: @NotBlank on status
    ReservationStatusResponse.java   — maps from ReservationStatusEntity

com.danielmichalski.reservations.web.payment/
    PaymentMethodController.java — GET/POST/DELETE /api/payment-methods
    PaymentMethodRequest.java    — validation: @NotBlank @Size(max=50) on name
    PaymentMethodResponse.java   — maps from PaymentMethodEntity

com.danielmichalski.reservations.web.room/
    RoomStatusController.java    — GET/POST/DELETE /api/room-statuses
    RoomStatusRequest.java       — validation: @NotBlank @Size on status + statusDescription
    RoomStatusResponse.java      — maps from RoomStatusEntity
    RoomTypeController.java      — GET/POST/DELETE /api/room-types
    RoomTypeRequest.java         — validation: @NotBlank @Size on description, @NotNull @Min(1) @Max(10) on multiplier
    RoomTypeResponse.java        — maps from RoomTypeEntity
```

## Endpoint Summary

| Entity | Base URL | GET all | GET by id | POST (create) | DELETE |
|--------|----------|---------|-----------|---------------|--------|
| Address | /api/addresses | ✅ | ✅ | ✅ 201 | ✅ |
| ReservationStatus | /api/reservation-statuses | ✅ | ✅ | ✅ 201 | ✅ |
| PaymentMethod | /api/payment-methods | ✅ | ✅ | ✅ 201 | ✅ |
| RoomStatus | /api/room-statuses | ✅ | ✅ | ✅ 201 | ✅ |
| RoomType | /api/room-types | ✅ | ✅ | ✅ 201 | ✅ |

## Controller Pattern (consistent across all 5)
- Constructor injection of the JPA repository
- `getAll()` → `repository.findAll()` → stream map to response DTO
- `getById(id)` → `repository.findById(id)` → orElseThrow EntityNotFoundException
- `create(request)` → `request.toEntity()` → `repository.save()` → response DTO (201 Created)
- `delete(id)` → existence check → `repository.deleteById()` or throw EntityNotFoundException

## DTO Pattern
- Java records with Jakarta validation annotations
- Request DTOs include `toEntity()` factory method
- Response DTOs include `static from(Entity)` factory method

## Tests
- 5 test classes, 7 tests each (35 total)
- Unit tests with Mockito (no Spring context)
- Coverage: getAll (2 cases), getById (happy + not found), create, delete (happy + not found)

## pom.xml Change
- Added `spring-boot-starter-test` dependency (scope: test)

## Build Verification
- `mvn clean compile` → BUILD SUCCESS
- `mvn test` → 35 tests, 0 failures
