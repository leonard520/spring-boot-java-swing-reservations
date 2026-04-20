# t18 — Reservation + Rate + RoomXReservation + Reports Frontend Features

## Summary

Fixed API contract mismatches and completed all 4 feature areas. The t10 scaffold already provided ~90% complete files. This task corrected model shapes, service methods, endpoint URLs, and display columns to match the architect's API contracts.

## Changes Applied

### 1. RoomReservation — Model + Service + List + Form Dialog
| File | Change |
|------|--------|
| `room-reservation.model.ts` | Replaced `id: number` with composite key (`roomId`/`reservationId`); fixed reservation embedded object to `{ id, clientName, fromDate, toDate }` per API; added `RoomReservationDeleteRequest` interface |
| `room-reservation.service.ts` | Changed `delete(id)` → `delete(request: RoomReservationDeleteRequest)` using `http.delete` with body |
| `room-reservation-list.component.ts` | Updated columns: room description, capacity, client name, from/to dates, room price; fixed `confirmDelete` to pass `{ roomId, reservationId }` |
| `room-reservation-form-dialog.component.ts` | Enhanced reservation display in `mat-select` to show `"Name Surname (fromDate — toDate)"` |

### 2. Rate — Model
| File | Change |
|------|--------|
| `rate.model.ts` | Added `numberOfPeople` to `room` embedded object; added `multiplier` to `roomType` embedded object |

### 3. Reservation — Model + Service
| File | Change |
|------|--------|
| `reservation.model.ts` | Added `value`/`dateOfPayment` to payment embedded object; added `pesel`/`phoneNumber`/`email` to client embedded object |
| `reservation.service.ts` | Added `findById(id: number)` method |

### 4. Rate — Service
| File | Change |
|------|--------|
| `rate.service.ts` | Added `findById(id: number)` method |

### 5. Reports — URL Fixes
| File | Old URL | Corrected URL |
|------|---------|---------------|
| `client-reservations-report.component.ts` | `/api/reports/client-reservation-counts` | `/api/reports/client-reservations` |
| `payment-methods-report.component.ts` | `/api/reports/payment-method-counts` | `/api/reports/payment-methods` |
| `room-statuses-report.component.ts` | `/api/reports/room-status-counts` | `/api/reports/room-statuses` |

## Build Status
`ng build` passes. Budget warning (688KB > 500KB) is pre-existing from Angular Material.
