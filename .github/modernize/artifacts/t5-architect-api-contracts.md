# REST API Contracts

All endpoints prefixed with `/api`. JSON request/response bodies. Standard HTTP status codes.

## Global Conventions

### Base URL
```
http://localhost:8080/api
```

### Common Response Codes
| Code | Meaning |
|------|---------|
| 200 | Success (GET, DELETE) |
| 201 | Created (POST) |
| 400 | Validation error |
| 404 | Entity not found |
| 409 | Constraint violation (e.g., FK in use, duplicate unique) |
| 500 | Internal server error |

### Validation Error Response (400)
```json
{
  "status": 400,
  "error": "Validation Failed",
  "errors": [
    { "field": "name", "message": "Name is required" },
    { "field": "pesel", "message": "PESEL must be exactly 11 characters" }
  ]
}
```

### Constraint Violation Response (409)
```json
{
  "status": 409,
  "error": "Conflict",
  "message": "Cannot delete address: referenced by existing clients"
}
```

### Date Format
All date fields serialized as ISO-8601 strings: `"2026-04-19"` (LocalDate) or `"2026-04-19T14:30:00"` (LocalDateTime). Backend converts between `java.util.Date` (entity) and `java.time.LocalDate` (DTO).

### ID Convention
All entity IDs are `Long` values in URL path parameters and response bodies. Request bodies for creation do NOT include `id` (server-generated).

---

## 1. Address Endpoints

**Base**: `/api/addresses`
**Controller**: `AddressController`
**Package**: `com.danielmichalski.reservations.web.address`

| Method | URL | Request Body | Response Body | Status | REQ |
|--------|-----|-------------|---------------|--------|-----|
| GET | `/api/addresses` | — | `AddressResponse[]` | 200 | REQ-004 |
| POST | `/api/addresses` | `AddressRequest` | `AddressResponse` | 201 | REQ-005, REQ-006 |
| DELETE | `/api/addresses/{id}` | — | — | 200 | REQ-007 |

### AddressRequest
```json
{
  "street": "string, required, max 100",
  "houseNumber": "string, required, max 10",
  "flatNumber": "string, required, max 10",
  "city": "string, required, max 50",
  "postalCode": "string, required, max 10"
}
```

### AddressResponse
```json
{
  "id": "long",
  "street": "string",
  "houseNumber": "string",
  "flatNumber": "string",
  "city": "string",
  "postalCode": "string"
}
```

### Validation Rules (REQ-006)
- All fields: `@NotBlank`

---

## 2. Client Endpoints

**Base**: `/api/clients`
**Controller**: `ClientController`
**Package**: `com.danielmichalski.reservations.web.client`

| Method | URL | Request Body | Response Body | Status | REQ |
|--------|-----|-------------|---------------|--------|-----|
| GET | `/api/clients` | — | `ClientResponse[]` | 200 | REQ-008 |
| POST | `/api/clients` | `ClientRequest` | `ClientResponse` | 201 | REQ-009, REQ-010 |
| DELETE | `/api/clients/{id}` | — | — | 200 | REQ-011 |

### ClientRequest
```json
{
  "name": "string, required, max 50",
  "surname": "string, required, max 50",
  "pesel": "string, required, exactly 11 chars",
  "phoneNumber": "string, required, max 20",
  "email": "string, required, max 30",
  "addressId": "long, required"
}
```

### ClientResponse
```json
{
  "id": "long",
  "name": "string",
  "surname": "string",
  "pesel": "string",
  "phoneNumber": "string",
  "email": "string",
  "address": {
    "id": "long",
    "street": "string",
    "houseNumber": "string",
    "flatNumber": "string",
    "city": "string",
    "postalCode": "string"
  }
}
```

### Validation Rules (REQ-010)
- `name`, `surname`, `phoneNumber`, `email`: `@NotBlank`
- `pesel`: `@NotBlank`, `@Size(min=11, max=11)`
- `addressId`: `@NotNull`

---

## 3. Reservation Status Endpoints

**Base**: `/api/reservation-statuses`
**Controller**: `ReservationStatusController`
**Package**: `com.danielmichalski.reservations.web.reservation`

| Method | URL | Request Body | Response Body | Status | REQ |
|--------|-----|-------------|---------------|--------|-----|
| GET | `/api/reservation-statuses` | — | `ReservationStatusResponse[]` | 200 | REQ-012 |
| POST | `/api/reservation-statuses` | `ReservationStatusRequest` | `ReservationStatusResponse` | 201 | REQ-013, REQ-014 |
| DELETE | `/api/reservation-statuses/{id}` | — | — | 200 | REQ-015 |

### ReservationStatusRequest
```json
{
  "status": "string, required"
}
```

### ReservationStatusResponse
```json
{
  "id": "long",
  "status": "string"
}
```

### Validation Rules (REQ-014)
- `status`: `@NotBlank`

---

## 4. Payment Method Endpoints

**Base**: `/api/payment-methods`
**Controller**: `PaymentMethodController`
**Package**: `com.danielmichalski.reservations.web.payment`

| Method | URL | Request Body | Response Body | Status | REQ |
|--------|-----|-------------|---------------|--------|-----|
| GET | `/api/payment-methods` | — | `PaymentMethodResponse[]` | 200 | REQ-016 |
| POST | `/api/payment-methods` | `PaymentMethodRequest` | `PaymentMethodResponse` | 201 | REQ-017, REQ-018 |
| DELETE | `/api/payment-methods/{id}` | — | — | 200 | REQ-019 |

### PaymentMethodRequest
```json
{
  "name": "string, required, max 50"
}
```

### PaymentMethodResponse
```json
{
  "id": "long",
  "name": "string"
}
```

### Validation Rules (REQ-018)
- `name`: `@NotBlank`

---

## 5. Payment Endpoints

**Base**: `/api/payments`
**Controller**: `PaymentController`
**Package**: `com.danielmichalski.reservations.web.payment`

| Method | URL | Request Body | Response Body | Status | REQ |
|--------|-----|-------------|---------------|--------|-----|
| GET | `/api/payments` | — | `PaymentResponse[]` | 200 | REQ-020 |
| POST | `/api/payments` | `PaymentRequest` | `PaymentResponse` | 201 | REQ-021, REQ-022 |
| DELETE | `/api/payments/{id}` | — | — | 200 | REQ-023 |

### PaymentRequest
```json
{
  "paymentMethodId": "long, required",
  "value": "long, required, > 0",
  "dateOfPayment": "string (ISO date: YYYY-MM-DD), required"
}
```

### PaymentResponse
```json
{
  "id": "long",
  "paymentMethod": {
    "id": "long",
    "name": "string"
  },
  "value": "long",
  "dateOfPayment": "string (ISO date: YYYY-MM-DD)"
}
```

### Validation Rules (REQ-022)
- `paymentMethodId`: `@NotNull`
- `value`: `@NotNull`, `@Min(1)`
- `dateOfPayment`: `@NotNull`

---

## 6. Reservation Endpoints

**Base**: `/api/reservations`
**Controller**: `ReservationController`
**Package**: `com.danielmichalski.reservations.web.reservation`

| Method | URL | Request Body | Response Body | Status | REQ |
|--------|-----|-------------|---------------|--------|-----|
| GET | `/api/reservations` | — | `ReservationResponse[]` | 200 | REQ-024 |
| POST | `/api/reservations` | `ReservationRequest` | `ReservationResponse` | 201 | REQ-025, REQ-026, REQ-027 |
| DELETE | `/api/reservations/{id}` | — | — | 200 | REQ-028 |

### ReservationRequest
```json
{
  "reservationStatusId": "long, required",
  "paymentId": "long, required",
  "clientId": "long, required",
  "fromDate": "string (ISO date: YYYY-MM-DD), required",
  "toDate": "string (ISO date: YYYY-MM-DD), required, must be after fromDate",
  "amount": "long, required, > 0"
}
```

Note: `reservationDate` is NOT in the request — the server auto-sets it to the current date (REQ-026).

### ReservationResponse
```json
{
  "id": "long",
  "reservationStatus": {
    "id": "long",
    "status": "string"
  },
  "payment": {
    "id": "long",
    "paymentMethod": { "id": "long", "name": "string" },
    "value": "long",
    "dateOfPayment": "string"
  },
  "client": {
    "id": "long",
    "name": "string",
    "surname": "string",
    "pesel": "string",
    "phoneNumber": "string",
    "email": "string"
  },
  "fromDate": "string (ISO date)",
  "toDate": "string (ISO date)",
  "reservationDate": "string (ISO date)",
  "amount": "long"
}
```

### Validation Rules (REQ-027)
- `reservationStatusId`, `paymentId`, `clientId`: `@NotNull`
- `fromDate`, `toDate`: `@NotNull`
- `amount`: `@NotNull`, `@Min(1)`
- Cross-field: `fromDate` must be before `toDate` (custom validator or `@AssertTrue`)

---

## 7. Room Status Endpoints

**Base**: `/api/room-statuses`
**Controller**: `RoomStatusController`
**Package**: `com.danielmichalski.reservations.web.room`

| Method | URL | Request Body | Response Body | Status | REQ |
|--------|-----|-------------|---------------|--------|-----|
| GET | `/api/room-statuses` | — | `RoomStatusResponse[]` | 200 | REQ-029 |
| POST | `/api/room-statuses` | `RoomStatusRequest` | `RoomStatusResponse` | 201 | REQ-030, REQ-031 |
| DELETE | `/api/room-statuses/{id}` | — | — | 200 | REQ-032 |

### RoomStatusRequest
```json
{
  "status": "string, required, max 100",
  "statusDescription": "string, required, max 255"
}
```

### RoomStatusResponse
```json
{
  "id": "long",
  "status": "string",
  "statusDescription": "string"
}
```

### Validation Rules (REQ-031)
- `status`, `statusDescription`: `@NotBlank`

---

## 8. Room Type Endpoints

**Base**: `/api/room-types`
**Controller**: `RoomTypeController`
**Package**: `com.danielmichalski.reservations.web.room`

| Method | URL | Request Body | Response Body | Status | REQ |
|--------|-----|-------------|---------------|--------|-----|
| GET | `/api/room-types` | — | `RoomTypeResponse[]` | 200 | REQ-033 |
| POST | `/api/room-types` | `RoomTypeRequest` | `RoomTypeResponse` | 201 | REQ-034, REQ-035 |
| DELETE | `/api/room-types/{id}` | — | — | 200 | REQ-036 |

### RoomTypeRequest
```json
{
  "description": "string, required, max 255",
  "multiplier": "integer, required, min 1, max 10"
}
```

### RoomTypeResponse
```json
{
  "id": "long",
  "description": "string",
  "multiplier": "integer"
}
```

### Validation Rules (REQ-035)
- `description`: `@NotBlank`
- `multiplier`: `@NotNull`, `@Min(1)`, `@Max(10)`

---

## 9. Room Endpoints

**Base**: `/api/rooms`
**Controller**: `RoomController`
**Package**: `com.danielmichalski.reservations.web.room`

| Method | URL | Request Body | Response Body | Status | REQ |
|--------|-----|-------------|---------------|--------|-----|
| GET | `/api/rooms` | — | `RoomResponse[]` | 200 | REQ-037 |
| POST | `/api/rooms` | `RoomRequest` | `RoomResponse` | 201 | REQ-038, REQ-039 |
| DELETE | `/api/rooms/{id}` | — | — | 200 | REQ-040 |

### RoomRequest
```json
{
  "roomStatusId": "long, required",
  "numberOfPeople": "integer, required, min 1, max 5",
  "description": "string, required, max 255"
}
```

### RoomResponse
```json
{
  "id": "long",
  "roomStatus": {
    "id": "long",
    "status": "string",
    "statusDescription": "string"
  },
  "numberOfPeople": "integer",
  "description": "string"
}
```

### Validation Rules (REQ-039)
- `roomStatusId`: `@NotNull`
- `numberOfPeople`: `@NotNull`, `@Min(1)`, `@Max(5)`
- `description`: `@NotBlank`

---

## 10. Rate Endpoints

**Base**: `/api/rates`
**Controller**: `RateController`
**Package**: `com.danielmichalski.reservations.web.rate`

| Method | URL | Request Body | Response Body | Status | REQ |
|--------|-----|-------------|---------------|--------|-----|
| GET | `/api/rates` | — | `RateResponse[]` | 200 | REQ-041 |
| POST | `/api/rates` | `RateRequest` | `RateResponse` | 201 | REQ-042, REQ-043 |
| DELETE | `/api/rates/{id}` | — | — | 200 | REQ-044 |

### RateRequest
```json
{
  "roomId": "long, required",
  "roomTypeId": "long, required",
  "defaultRate": "long, required, > 0"
}
```

### RateResponse
```json
{
  "id": "long",
  "room": {
    "id": "long",
    "numberOfPeople": "integer",
    "description": "string"
  },
  "roomType": {
    "id": "long",
    "description": "string",
    "multiplier": "integer"
  },
  "defaultRate": "long"
}
```

### Validation Rules (REQ-043)
- `roomId`, `roomTypeId`: `@NotNull`
- `defaultRate`: `@NotNull`, `@Min(1)`

---

## 11. Room × Reservation Endpoints

**Base**: `/api/room-reservations`
**Controller**: `RoomReservationController`
**Package**: `com.danielmichalski.reservations.web.room`

| Method | URL | Request Body | Response Body | Status | REQ |
|--------|-----|-------------|---------------|--------|-----|
| GET | `/api/room-reservations` | — | `RoomReservationResponse[]` | 200 | REQ-045 |
| POST | `/api/room-reservations` | `RoomReservationRequest` | `RoomReservationResponse` | 201 | REQ-046, REQ-047 |
| DELETE | `/api/room-reservations` | `RoomReservationDeleteRequest` | — | 200 | REQ-048 |

Note: DELETE uses a request body with composite key (roomId + reservationId) since this entity has no single-field ID.

### RoomReservationRequest
```json
{
  "roomId": "long, required",
  "reservationId": "long, required",
  "roomPrice": "integer, required, > 0"
}
```

### RoomReservationDeleteRequest
```json
{
  "roomId": "long, required",
  "reservationId": "long, required"
}
```

### RoomReservationResponse
```json
{
  "roomId": "long",
  "reservationId": "long",
  "room": {
    "id": "long",
    "numberOfPeople": "integer",
    "description": "string"
  },
  "reservation": {
    "id": "long",
    "client": { "name": "string", "surname": "string" },
    "fromDate": "string",
    "toDate": "string"
  },
  "roomPrice": "integer"
}
```

### Validation Rules (REQ-047)
- `roomId`, `reservationId`: `@NotNull`
- `roomPrice`: `@NotNull`, `@Min(1)`

---

## 12. Reports Endpoints

**Base**: `/api/reports`
**Controller**: `ReportController`
**Package**: `com.danielmichalski.reservations.web.report`

| Method | URL | Response Body | Status | REQ |
|--------|-----|---------------|--------|-----|
| GET | `/api/reports/client-reservations` | `ClientReservationCountResponse[]` | 200 | REQ-049 |
| GET | `/api/reports/payment-methods` | `PaymentMethodCountResponse[]` | 200 | REQ-050 |
| GET | `/api/reports/room-statuses` | `RoomStatusCountResponse[]` | 200 | REQ-051 |

### ClientReservationCountResponse
```json
{
  "name": "string",
  "email": "string",
  "count": "long"
}
```

### PaymentMethodCountResponse
```json
{
  "name": "string",
  "count": "long"
}
```

### RoomStatusCountResponse
```json
{
  "status": "string",
  "count": "long"
}
```

---

## Endpoint Summary

| # | Resource | GET (list) | POST (create) | DELETE | Total |
|---|----------|-----------|---------------|--------|-------|
| 1 | Addresses | ✓ | ✓ | ✓ | 3 |
| 2 | Clients | ✓ | ✓ | ✓ | 3 |
| 3 | Reservation Statuses | ✓ | ✓ | ✓ | 3 |
| 4 | Payment Methods | ✓ | ✓ | ✓ | 3 |
| 5 | Payments | ✓ | ✓ | ✓ | 3 |
| 6 | Reservations | ✓ | ✓ | ✓ | 3 |
| 7 | Room Statuses | ✓ | ✓ | ✓ | 3 |
| 8 | Room Types | ✓ | ✓ | ✓ | 3 |
| 9 | Rooms | ✓ | ✓ | ✓ | 3 |
| 10 | Rates | ✓ | ✓ | ✓ | 3 |
| 11 | Room × Reservations | ✓ | ✓ | ✓ | 3 |
| 12 | Reports (3 sub-endpoints) | ✓×3 | — | — | 3 |
| | **Total** | **14** | **11** | **11** | **36** |

## Backend Package Structure

```
com.danielmichalski.reservations.web/
├── WebConfig.java                     ← CORS configuration
├── GlobalExceptionHandler.java        ← @ControllerAdvice for error responses
├── dto/
│   └── ErrorResponse.java             ← Standard error response structure
├── address/
│   ├── AddressController.java
│   └── dto/
│       ├── AddressRequest.java
│       └── AddressResponse.java
├── client/
│   ├── ClientController.java
│   └── dto/
│       ├── ClientRequest.java
│       └── ClientResponse.java
├── payment/
│   ├── PaymentController.java
│   ├── PaymentMethodController.java
│   └── dto/
│       ├── PaymentRequest.java
│       ├── PaymentResponse.java
│       ├── PaymentMethodRequest.java
│       └── PaymentMethodResponse.java
├── reservation/
│   ├── ReservationController.java
│   ├── ReservationStatusController.java
│   └── dto/
│       ├── ReservationRequest.java
│       ├── ReservationResponse.java
│       ├── ReservationStatusRequest.java
│       └── ReservationStatusResponse.java
├── room/
│   ├── RoomController.java
│   ├── RoomStatusController.java
│   ├── RoomTypeController.java
│   ├── RoomReservationController.java
│   └── dto/
│       ├── RoomRequest.java
│       ├── RoomResponse.java
│       ├── RoomStatusRequest.java
│       ├── RoomStatusResponse.java
│       ├── RoomTypeRequest.java
│       ├── RoomTypeResponse.java
│       ├── RoomReservationRequest.java
│       ├── RoomReservationDeleteRequest.java
│       └── RoomReservationResponse.java
├── rate/
│   ├── RateController.java
│   └── dto/
│       ├── RateRequest.java
│       └── RateResponse.java
└── report/
    ├── ReportController.java
    └── dto/
        ├── ClientReservationCountResponse.java
        ├── PaymentMethodCountResponse.java
        └── RoomStatusCountResponse.java
```

## Controller Implementation Pattern

Every controller follows this pattern (example: AddressController):

```java
@RestController
@RequestMapping("/api/addresses")
@RequiredArgsConstructor
public class AddressController {

    private final AddressService addressService;

    @GetMapping
    public List<AddressResponse> findAll() {
        return addressService.findAll().stream()
            .map(AddressResponse::from)
            .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AddressResponse create(@Valid @RequestBody AddressRequest request) {
        AddressEntity entity = request.toEntity();
        addressService.save(entity);
        return AddressResponse.from(entity);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        AddressEntity entity = addressRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Address not found"));
        addressService.remove(entity);
    }
}
```

Key patterns:
- `Request.toEntity()` — DTO creates entity (for simple entities)
- `Request.toEntity(relatedEntity1, relatedEntity2)` — for entities with FK relationships, controller fetches related entities by ID first
- `Response.from(entity)` — static factory on response DTO
- `@Valid` triggers Jakarta Bean Validation on request DTOs
- `@ControllerAdvice` handles `MethodArgumentNotValidException` → 400 error response
- `DataIntegrityViolationException` → 409 Conflict
- `EntityNotFoundException` (custom or JPA) → 404

## Global Exception Handler

```java
@ControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErrorResponse handleValidation(MethodArgumentNotValidException ex) {
        // Extract field errors → ErrorResponse with structured error list
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public ErrorResponse handleConstraintViolation(DataIntegrityViolationException ex) {
        // FK or unique constraint violation
    }

    @ExceptionHandler(EntityNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ErrorResponse handleNotFound(EntityNotFoundException ex) {
        // Entity lookup miss
    }
}
```
