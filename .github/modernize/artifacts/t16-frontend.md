# t16 — Room Frontend: List/Form components with dropdowns for RoomStatus

## Summary

Room feature was already scaffolded in t10 with correct model, list, form dialog (including RoomStatus mat-select dropdown), and service. This task applied two enhancements per the established t12 pattern:

1. **Service** — added `findById(id: number)` method (`GET /api/rooms/{id}`)
2. **Form dialog** — added `maxLength(255)` validator + `maxlength="255"` HTML attribute on description field per DTO catalog `@Size(max = 255)`

## API Contract Alignment

The existing scaffold already matched the architect's API contract:
- **RoomRequest**: `{ roomStatusId: number, numberOfPeople: number, description: string }`
- **RoomResponse**: `{ id: number, roomStatus: RoomStatusResponse, numberOfPeople: number, description: string }`

**Note**: Task synthesized context mentioned `roomTypeId` and `roomNumber` fields, but the API contract (t5-architect-api-contracts §9) defines Room with `roomStatusId`, `numberOfPeople`, and `description` only. Followed API contract as authoritative source.

## Files Modified

| File | Change |
|------|--------|
| `reservation-web/src/app/features/room/room.service.ts` | Added `findById(id)` method |
| `reservation-web/src/app/features/room/room-form-dialog.component.ts` | Added `maxLength(255)` validator + `maxlength` HTML attribute on description |

## Build Status

`ng build` passes. Budget warning (688KB > 500KB) is pre-existing from Angular Material.
