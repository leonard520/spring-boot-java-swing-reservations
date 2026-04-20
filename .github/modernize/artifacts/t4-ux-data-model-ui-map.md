# Entity-to-Screen Mapping & Data Model

## 1. Entity Relationship Diagram

```
AddressEntity (1) ←────── (N) ClientEntity
                                   │
                                   │ (1)
                                   ▼
PaymentMethodEntity (1) ←── (N) PaymentEntity (1) ←── (N) ReservationEntity
                                                            │         │
                                                            │         │
ReservationStatusEntity (1) ←───────────────────────────────┘         │
                                                                      │
                                                               ┌──────┘
                                                               │
RoomStatusEntity (1) ←── (N) RoomEntity ──┐               ┌───┘
                                          │               │
                              RoomXReservationEntity ◄────┘
                              (composite PK: room + reservation)
                              + roomPrice

RoomTypeEntity (1) ←── (N) RateEntity ──→ (N) RoomEntity
```

## 2. Complete Entity Field Reference

### AddressEntity (`address` table)

| Field | Java Type | DB Column | Nullable | UI Widget | Validation |
|-------|-----------|-----------|----------|-----------|------------|
| id | Long | id | No (auto) | — | — |
| street | String | street | — | JTextField | Required |
| houseNumber | String | house_number | — | JTextField | Required |
| flatNumber | String | flat_number | — | JTextField | Required |
| city | String | city | — | JTextField | Required |
| postalCode | String | postal_code | — | JTextField | Required |

**Display format (toString):** `"{street} {houseNumber}/{flatNumber} {city} {postalCode}"`

### ClientEntity (`client` table)

| Field | Java Type | DB Column | Nullable | UI Widget | Validation |
|-------|-----------|-----------|----------|-----------|------------|
| id | Long | id | No (auto) | — | — |
| name | String | name | — | JTextField | Required |
| surname | String | surname | — | JTextField | Required |
| pesel | String | pesel | — | JTextField | Required, length = 11 |
| phoneNumber | String | phone_number | — | JTextField | Required |
| email | String | email | — | JTextField | Required |
| address | AddressEntity | address_id (FK) | — | JComboBox | Required |

**Display format (toString):** `"{name} {surname}"`

### PaymentMethodEntity (`payment_method` table)

| Field | Java Type | DB Column | Nullable | UI Widget | Validation |
|-------|-----------|-----------|----------|-----------|------------|
| id | Long | id | No (auto) | — | — |
| name | String | name | — | JTextField | Required |

**Display format (toString):** `"{name}"`

### PaymentEntity (`payment` table)

| Field | Java Type | DB Column | Nullable | UI Widget | Validation |
|-------|-----------|-----------|----------|-----------|------------|
| id | Long | id | No (auto) | — | — |
| paymentMethod | PaymentMethodEntity | payment_method_id (FK) | — | JComboBox | Required |
| value | Long | value | — | JTextField (Long parse) | Required, > 0 |
| dateOfPayment | Date | date_of_payment | — | JDateChooser | Required |

**Display format (toString):** `"{paymentMethod}"` (→ method name)

### ReservationStatusEntity (`reservation_status` table)

| Field | Java Type | DB Column | Nullable | UI Widget | Validation |
|-------|-----------|-----------|----------|-----------|------------|
| id | Long | id | No (auto) | — | — |
| status | String | status | — | JTextField | Required |

**Display format (toString):** `"{status}"`

### ReservationEntity (`reservation` table)

| Field | Java Type | DB Column | Nullable | UI Widget | Validation |
|-------|-----------|-----------|----------|-----------|------------|
| id | Long | id | No (auto) | — | — |
| reservationStatus | ReservationStatusEntity | reservation_status_id (FK) | — | JComboBox | Required |
| payment | PaymentEntity | payment_id (FK) | — | JComboBox | Required |
| client | ClientEntity | client_id (FK) | — | JComboBox | Required |
| fromDate | Date | from_date | — | JDateChooser | Required |
| toDate | Date | to_date | — | JDateChooser | Required, > fromDate |
| reservationDate | Date | reservation_date | — | Auto (current date) | Auto-set |
| amount | Long | amount | — | JTextField (Long parse) | Required, > 0 |

**Display format (toString):** `client.toString()` → `"{clientName} {clientSurname}"`

### RoomStatusEntity (`room_status` table)

| Field | Java Type | DB Column | Nullable | UI Widget | Validation |
|-------|-----------|-----------|----------|-----------|------------|
| id | Long | id | No (auto) | — | — |
| status | String | status | — | JTextField | Required |
| statusDescription | String | status_description | — | JTextField | Required |

**Display format (toString):** `"{status} {statusDescription}"`

### RoomTypeEntity (`room_type` table)

| Field | Java Type | DB Column | Nullable | UI Widget | Validation |
|-------|-----------|-----------|----------|-----------|------------|
| id | Long | id | No (auto) | — | — |
| description | String | description | — | JTextField | Required |
| multiplier | Integer | multiplier | — | JSpinner (1–10) | Required, > 0 |

**Display format (toString):** `"{description}"`

### RoomEntity (`room` table)

| Field | Java Type | DB Column | Nullable | UI Widget | Validation |
|-------|-----------|-----------|----------|-----------|------------|
| id | Long | id | No (auto) | — | — |
| roomStatus | RoomStatusEntity | room_status_id (FK) | — | JComboBox | Required |
| numberOfPeople | Integer | number_of_people | — | JSpinner (1–5) | Required, > 0 |
| description | String | description | — | JTextField | Required |

**Display format (toString):** `"{description}"`

### RateEntity (`rate` table)

| Field | Java Type | DB Column | Nullable | UI Widget | Validation |
|-------|-----------|-----------|----------|-----------|------------|
| id | Long | id | No (auto) | — | — |
| room | RoomEntity | room_id (FK) | — | JComboBox | Required |
| roomType | RoomTypeEntity | room_type_id (FK) | — | JComboBox | Required |
| defaultRate | Long | default_rate | — | JTextField (Long parse) | Required, > 0 |

### RoomXReservationEntity (`room_x_reservation` table)

| Field | Java Type | DB Column | Nullable | UI Widget | Validation |
|-------|-----------|-----------|----------|-----------|------------|
| roomXReservationPK.room | RoomEntity | room_id (composite PK, FK) | No | JComboBox | Required |
| roomXReservationPK.reservation | ReservationEntity | reservation_id (composite PK, FK) | No | JComboBox | Required |
| roomPrice | Integer | room_price | — | JTextField (Int parse) | Required, > 0 |

---

## 3. Report DTOs and Data Sources

| Report | DTO | Source Method | Fields |
|--------|-----|---------------|--------|
| Payment Count | `PaymentMethodCountDto(name, count)` | `PaymentMethodService.getPaymentMethodCount()` | Payment method name + usage count |
| Room Status Count | `RoomStatusesCountDto(status, count)` | `RoomStatusService.getRoomStatusesCount()` | Room status name + room count |
| Client Reservations | `ClientReservationCountDto(name, email, count)` | `ClientService.getClientReservationsCount()` | Client name + email + reservation count |

These are aggregate queries executed on the server side. In the Angular app, these should map to dedicated API endpoints (e.g., `GET /api/reports/payment-method-counts`).

---

## 4. Foreign Key Dependency Chain (Form Loading Order)

When opening a form that has dropdown references, the controller loads reference data first. This defines which APIs must be called before a form can render:

| Form | Required Reference Data | API Calls Before Render |
|------|------------------------|------------------------|
| Address | (none) | — |
| Client | All Addresses | `GET /api/addresses` |
| Payment Method | (none) | — |
| Payment | All Payment Methods | `GET /api/payment-methods` |
| Reservation Status | (none) | — |
| Reservation | All Reservation Statuses + Payments + Clients | 3 API calls |
| Room Status | (none) | — |
| Room Type | (none) | — |
| Room | All Room Statuses | `GET /api/room-statuses` |
| Rate | All Rooms + Room Types | 2 API calls |
| Room × Reservation | All Reservations + Rooms | 2 API calls |

---

## 5. Validation Rules Summary

| Entity | Rule | Error Message |
|--------|------|---------------|
| ALL | Required fields must be non-null and non-empty | "Not all required fields have been filled or filled data is incorrect" |
| ALL (numeric) | Value must be > 0 | (same generic message) |
| Client | PESEL length must be exactly 11 | "PESEL should contain 11 characters." |
| Reservation | fromDate must be before toDate | "Date from must be earlier than date to" |

---

## 6. Delete Constraint Behavior

When a user attempts to remove an entity that has foreign key references (e.g., deleting an Address used by a Client), the backend throws a constraint violation. The UI catches this and shows:

> "Could not delete a row. Check if there are any connections between tables."

In Angular, this should be handled as an HTTP 409 (Conflict) response from the API, displayed as a snackbar or toast message.
