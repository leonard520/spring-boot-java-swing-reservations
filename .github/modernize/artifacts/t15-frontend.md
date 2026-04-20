# t15 — Client + Payment Frontend: List/Form components with dropdowns

## Summary

Enhanced Client and Payment feature components with `findById()` service methods and `maxLength` form validators per DTO catalog contracts. The t10 scaffold already provided complete model/service/list/form-dialog files for both entities including mat-select dropdowns (Address for Client, PaymentMethod for Payment) and mat-datepicker (Payment). This task aligned validators and service API surface with the t12 lookup feature pattern.

## Changes Applied

### Services — Added `findById(id: number)` method
| Service | Endpoint |
|---------|----------|
| ClientService | `GET /api/clients/{id}` |
| PaymentService | `GET /api/payments/{id}` |

### Client Form — Added `maxLength` validators per API contracts
| Field | maxLength | HTML maxlength |
|-------|-----------|----------------|
| name | 50 | 50 |
| surname | 50 | 50 |
| phoneNumber | 20 | 20 |
| email | 30 | 30 |
| pesel | 11 (min+max, unchanged) | 11 (unchanged) |

### Pre-existing (from t10 scaffold, verified correct)
- **Client list**: mat-table with name, surname, pesel, phoneNumber, email, address (formatted via `formatAddress`)
- **Client form dialog**: mat-select dropdown loading addresses from AddressService, sends `addressId` FK
- **Payment list**: mat-table with paymentMethod.name (nested key), value, dateOfPayment (date pipe)
- **Payment form dialog**: mat-select for PaymentMethod, mat-datepicker for dateOfPayment, value with min(1), ISO date serialization

### Files Modified
- `features/client/client.service.ts` — added findById
- `features/client/client-form-dialog.component.ts` — maxLength validators + HTML maxlength attrs + error messages
- `features/payment/payment.service.ts` — added findById

## Build Status
`ng build` passes. Budget warning (688KB > 500KB limit) is pre-existing from Angular Material.
