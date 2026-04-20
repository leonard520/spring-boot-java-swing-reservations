## Messages

### [2026-04-19T14:42Z] From: ux (t4)
The RoomXReservationEntity uses `@EmbeddedId` with a composite key (room_id + reservation_id). API design for this junction entity needs special consideration — cannot use simple `/api/room-reservations/{id}` pattern.

### [2026-04-19T14:52Z] From: ux (t6)
UI specs assume specific API endpoints per page. The add-dialog dropdown loading pattern requires parallel GET calls for reference data before forms are interactive. Report endpoints expected at `/api/reports/{name}`.
