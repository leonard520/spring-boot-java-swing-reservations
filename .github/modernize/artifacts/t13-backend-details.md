# t13 — Client + Payment Backend: Detailed Changes

## Package Structure
```
com.danielmichalski.reservations.web.client/
    ClientController.java    — GET/POST/DELETE /api/clients, GET /api/clients/{id}
    ClientRequest.java       — validation: @NotBlank @Size on name/surname/pesel/phoneNumber/email, @NotNull on addressId
    ClientResponse.java      — maps from ClientEntity, embeds AddressResponse

com.danielmichalski.reservations.web.payment/
    PaymentController.java   — GET/POST/DELETE /api/payments, GET /api/payments/{id}
    PaymentRequest.java      — validation: @NotNull on paymentMethodId/dateOfPayment, @NotNull @Min(1) on value
    PaymentResponse.java     — maps from PaymentEntity, embeds PaymentMethodResponse, converts Date→LocalDate
```

## Endpoint Summary

| Entity | Base URL | GET all | GET by id | POST (create) | DELETE |
|--------|----------|---------|-----------|---------------|--------|
| Client | /api/clients | ✅ | ✅ | ✅ 201 | ✅ |
| Payment | /api/payments | ✅ | ✅ | ✅ 201 | ✅ |

## FK Mapping Pattern

### Client → Address
- `ClientRequest.addressId` (Long) → controller looks up `AddressEntity` via `AddressRepository.findById()`
- If not found → 404 via `EntityNotFoundException`
- `ClientResponse.address` embeds full `AddressResponse` (id, street, houseNumber, flatNumber, city, postalCode)

### Payment → PaymentMethod
- `PaymentRequest.paymentMethodId` (Long) → controller looks up `PaymentMethodEntity` via `PaymentMethodRepository.findById()`
- If not found → 404 via `EntityNotFoundException`
- `PaymentResponse.paymentMethod` embeds full `PaymentMethodResponse` (id, name)
- `PaymentResponse.dateOfPayment` uses `DateConverter.toLocalDate()` to convert `java.util.Date` → `java.time.LocalDate`
- `PaymentController.create()` uses `DateConverter.toDate()` to convert `LocalDate` → `Date` for entity construction

## Tests
- 2 test classes, 8 tests each (16 total)
- Unit tests with Mockito (no Spring context)
- Coverage: getAll (2 cases), getById (happy + not found), create (happy + FK not found), delete (happy + not found)
- Extra test vs t11 lookup pattern: `create_throwsWhenFkNotFound` — validates FK lookup failure returns 404

## Build Verification
- `mvn clean compile` → BUILD SUCCESS
- `mvn test` → 59 tests (16 new + 43 existing), 0 failures
