# t12 — Lookup Data Frontend: Address, ReservationStatus, PaymentMethod, RoomStatus, RoomType

## Summary

Enhanced 5 lookup entity features with API-contract-aligned validation and full CRUD service methods. The t10 scaffold already provided complete model/service/list/form-dialog files for all 5 entities. This task added `findById()` to all services and `maxLength` validators to all form fields per the DTO catalog `@Size` annotations.

## Changes Applied

### Services — Added `findById(id: number)` method
| Service | Endpoint |
|---------|----------|
| AddressService | `GET /api/addresses/{id}` |
| ReservationStatusService | `GET /api/reservation-statuses/{id}` |
| PaymentMethodService | `GET /api/payment-methods/{id}` |
| RoomStatusService | `GET /api/room-statuses/{id}` |
| RoomTypeService | `GET /api/room-types/{id}` |

### Forms — Added `maxLength` validators per API contracts
| Entity | Field → maxLength |
|--------|------------------|
| Address | street→100, houseNumber→10, flatNumber→10, city→50, postalCode→10 |
| PaymentMethod | name→50 |
| RoomStatus | status→100, statusDescription→255 |
| RoomType | description→255 |
| ReservationStatus | (no @Size constraints in API — unchanged) |

### Files Modified
- `features/address/address.service.ts` — added findById
- `features/address/address-form-dialog.component.ts` — maxLength validators + HTML maxlength attrs
- `features/reservation-status/reservation-status.service.ts` — added findById
- `features/payment-method/payment-method.service.ts` — added findById
- `features/payment-method/payment-method-form-dialog.component.ts` — maxLength(50)
- `features/room-status/room-status.service.ts` — added findById
- `features/room-status/room-status-form-dialog.component.ts` — maxLength(100/255)
- `features/room-type/room-type.service.ts` — added findById
- `features/room-type/room-type-form-dialog.component.ts` — maxLength(255)

## Build Status
`ng build` passes. Budget warning (688KB > 500KB limit) is pre-existing from Angular Material, not from these changes.
