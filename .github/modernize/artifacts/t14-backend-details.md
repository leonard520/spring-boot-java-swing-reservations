# t14 — Room Backend: Detailed Changes

## Package Structure
```
com.danielmichalski.reservations.web.room/
    RoomController.java     — GET/POST/DELETE /api/rooms
    RoomRequest.java        — validation: @NotNull roomStatusId, @NotNull @Min(1) @Max(5) numberOfPeople, @NotBlank @Size(max=255) description
    RoomResponse.java       — maps from RoomEntity with embedded RoomStatusResponse
```

## Endpoint Summary

| Method | URL | Request Body | Response Body | Status |
|--------|-----|-------------|---------------|--------|
| GET | /api/rooms | — | RoomResponse[] | 200 |
| GET | /api/rooms/{id} | — | RoomResponse | 200 |
| POST | /api/rooms | RoomRequest | RoomResponse | 201 |
| DELETE | /api/rooms/{id} | — | — | 200 |

## Controller Pattern
- Constructor injection of RoomRepository + RoomStatusRepository
- `getAll()` → `roomRepository.findAll()` → stream map to RoomResponse
- `getById(id)` → `roomRepository.findById(id)` → orElseThrow EntityNotFoundException
- `create(request)` → resolve RoomStatus FK → construct RoomEntity → save → RoomResponse (201)
- `delete(id)` → existence check → `roomRepository.deleteById()` or throw EntityNotFoundException

## FK Resolution
- RoomRequest contains `roomStatusId` (Long) — resolved via `roomStatusRepository.findById()` before entity creation
- RoomResponse embeds full `RoomStatusResponse` (id, status, statusDescription) via `RoomStatusResponse.from()`

## DTO Details
- `RoomRequest`: record with `@NotNull Long roomStatusId`, `@NotNull @Min(1) @Max(5) Integer numberOfPeople`, `@NotBlank @Size(max=255) String description`
- `RoomResponse`: record with `Long id`, `RoomStatusResponse roomStatus`, `Integer numberOfPeople`, `String description`

## Tests
- 1 test class: `RoomControllerTest` — 8 tests
- Coverage: getAll (2 cases), getById (happy + not found), create (happy + FK not found), delete (happy + not found)
- Unit tests with Mockito (no Spring context)

## Build Verification
- `mvn clean compile` → BUILD SUCCESS
- `mvn test` → 59 tests (8 new Room + 51 existing), 0 failures
