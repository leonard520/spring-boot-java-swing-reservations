# t17 — Backend Implementation Details

## Bug Fix
- **RoomXReservationValidator** — Fixed duplicate `getReservation()` check; second check now correctly calls `getRoom()`

## New Files

### Reservation (package: `web.reservation`)
| File | Purpose |
|------|---------|
| `ReservationRequest.java` | Request DTO with @NotNull for statusId/paymentId/clientId/fromDate/toDate, @Min(1) for amount |
| `ReservationResponse.java` | Response DTO with embedded reservationStatus, payment, client; Date→LocalDate via DateConverter |
| `ReservationController.java` | GET /api/reservations, GET /{id}, POST (looks up 3 FKs, auto-sets reservationDate), DELETE /{id} |

### Rate (package: `web.rate`)
| File | Purpose |
|------|---------|
| `RateRequest.java` | Request DTO with @NotNull for roomId/roomTypeId, @Min(1) for defaultRate |
| `RateResponse.java` | Response DTO with embedded room and roomType |
| `RateController.java` | GET /api/rates, GET /{id}, POST (looks up room + roomType FKs), DELETE /{id} |

### RoomReservation (package: `web.room`)
| File | Purpose |
|------|---------|
| `RoomReservationRequest.java` | Request DTO with @NotNull for roomId/reservationId, @Min(1) for roomPrice |
| `RoomReservationDeleteRequest.java` | Delete request with composite key (roomId + reservationId) |
| `RoomReservationResponse.java` | Response with nested RoomSummary and ReservationSummary records |
| `RoomReservationController.java` | GET /api/room-reservations, POST, DELETE (body-based with composite key) |

### Reports (package: `web.report`)
| File | Purpose |
|------|---------|
| `ClientReservationCountResponse.java` | Response DTO wrapping ClientReservationCountDto |
| `PaymentMethodCountResponse.java` | Response DTO wrapping PaymentMethodCountDto |
| `RoomStatusCountResponse.java` | Response DTO wrapping RoomStatusesCountDto |
| `ReportController.java` | GET /api/reports/client-reservations, /payment-methods, /room-statuses |

### Tests
| File | Tests |
|------|-------|
| `ReservationControllerTest.java` | 10 tests: getAll, getById, create (with 3 FK not-found cases), delete |
| `RateControllerTest.java` | 9 tests: getAll, getById, create (with 2 FK not-found cases), delete |
| `RoomReservationControllerTest.java` | 8 tests: getAll, create (with FK not-found), delete (with FK not-found) |
| `ReportControllerTest.java` | 6 tests: 2 per report endpoint (data + empty) |

## Modified Files
| File | Change |
|------|--------|
| `RoomXReservationValidator.java` | Fixed duplicate `getReservation()` → second check now `getRoom()` |

## Endpoint Summary
| Endpoint | Method | Status |
|----------|--------|--------|
| `/api/reservations` | GET | ✅ |
| `/api/reservations/{id}` | GET | ✅ |
| `/api/reservations` | POST | ✅ |
| `/api/reservations/{id}` | DELETE | ✅ |
| `/api/rates` | GET | ✅ |
| `/api/rates/{id}` | GET | ✅ |
| `/api/rates` | POST | ✅ |
| `/api/rates/{id}` | DELETE | ✅ |
| `/api/room-reservations` | GET | ✅ |
| `/api/room-reservations` | POST | ✅ |
| `/api/room-reservations` | DELETE | ✅ |
| `/api/reports/client-reservations` | GET | ✅ |
| `/api/reports/payment-methods` | GET | ✅ |
| `/api/reports/room-statuses` | GET | ✅ |

## Test Results
- **Total suite: 92 tests, 0 failures, 0 errors**
- New tests: 33 (10 reservation + 9 rate + 8 room-reservation + 6 report)
