# API Design Conventions

Conventions for REST API endpoint design in the reservations web migration.

## Rule
1. All endpoints MUST be prefixed with `/api/<domain-plural>` (e.g., `/api/clients`, `/api/room-statuses`).
2. Request DTOs MUST be Java records named `<Entity>Request`; response DTOs MUST be records named `<Entity>Response`.
3. Response DTOs MUST embed related entity data inline (e.g., `ClientResponse` contains `AddressResponse`), not just foreign key IDs.
4. Request DTOs for creation MUST use foreign key IDs (e.g., `addressId: Long`), not embedded objects.
5. All request DTOs MUST use Jakarta Bean Validation annotations (`@NotBlank`, `@NotNull`, `@Min`, `@Size`).
6. Response DTOs MUST have a static `from(Entity)` factory method for entity-to-DTO conversion.
7. Date fields in DTOs MUST use `java.time.LocalDate`, even though entities use `java.util.Date`.
8. DELETE endpoints use `/{id}` path parameter for single-PK entities; use request body for composite-PK entities (RoomXReservation).
9. Error responses MUST follow the structured `ErrorResponse` format with `status`, `error`, `message`, and optional `errors[]` for field-level validation failures.

## Rationale
Ensures consistent API shape across all 12 controllers. Inline embedding avoids N+1 fetches on the frontend for a small dataset. ID-based requests keep payloads minimal and prevent entity state conflicts. Originated in t5 architecture design.

## Example
```java
// Request (uses FK ID)
public record ClientRequest(@NotBlank String name, @NotNull Long addressId) {}

// Response (embeds related entity)
public record ClientResponse(Long id, String name, AddressResponse address) {
    public static ClientResponse from(ClientEntity e) { ... }
}
```

## History
- v1 (2026-04-19, t5): initial — established from REST API contract design
