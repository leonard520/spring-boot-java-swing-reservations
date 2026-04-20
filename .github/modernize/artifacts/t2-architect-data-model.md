# Data Model

## Base Entity

All entities except `RoomXReservationEntity` extend `BaseEntity` (`@MappedSuperclass`):
- `id: Long` — `@Id @GeneratedValue(strategy = IDENTITY)`

## Entity Inventory

### 1. AddressEntity (`address`)

| Field | Java Type | DB Column | DB Type | Nullable | Constraints |
|-------|-----------|-----------|---------|----------|-------------|
| id | Long | id | BIGINT | NO | PK (sequence: address_seq) |
| street | String | street | VARCHAR(100) | NO | |
| houseNumber | String | house_number | VARCHAR(10) | NO | |
| flatNumber | String | flat_number | VARCHAR(10) | NO | |
| city | String | city | VARCHAR(50) | NO | Indexed |
| postalCode | String | postal_code | VARCHAR(10) | NO | |

History table: `address_history` (PostgreSQL trigger: `changing_address`)

### 2. ClientEntity (`client`)

| Field | Java Type | DB Column | DB Type | Nullable | Constraints |
|-------|-----------|-----------|---------|----------|-------------|
| id | Long | id | BIGINT | NO | PK (sequence: client_seq) |
| address | AddressEntity | address_id | BIGINT | NO | FK → address.id, Indexed |
| name | String | name | VARCHAR(50) | NO | |
| surname | String | surname | VARCHAR(50) | NO | |
| pesel | String | pesel | VARCHAR(20) | NO | UNIQUE, Indexed |
| phoneNumber | String | phone_number | VARCHAR(20) | NO | Indexed |
| email | String | email | VARCHAR(30) | NO | |

Relationship: `@ManyToOne` → AddressEntity
History table: `client_history` (trigger: `changing_client_data`)

### 3. PaymentMethodEntity (`payment_method`)

| Field | Java Type | DB Column | DB Type | Nullable | Constraints |
|-------|-----------|-----------|---------|----------|-------------|
| id | Long | id | BIGINT | NO | PK (sequence: payment_method_seq) |
| name | String | name | VARCHAR(50) | NO | UNIQUE |

Sample data: Debit card, Credit card, Cash

### 4. PaymentEntity (`payment`)

| Field | Java Type | DB Column | DB Type | Nullable | Constraints |
|-------|-----------|-----------|---------|----------|-------------|
| id | Long | id | BIGINT | NO | PK (sequence: payment_seq) |
| paymentMethod | PaymentMethodEntity | payment_method_id | BIGINT | NO | FK → payment_method.id, Indexed |
| value | Long | value | BIGINT | NO | |
| dateOfPayment | Date | date_of_payment | TIMESTAMP | NO | |

Relationship: `@ManyToOne` → PaymentMethodEntity
Date handling: defensive copying in constructor and getter

### 5. RoomStatusEntity (`room_status`)

| Field | Java Type | DB Column | DB Type | Nullable | Constraints |
|-------|-----------|-----------|---------|----------|-------------|
| id | Long | id | BIGINT | NO | PK (sequence: room_status_seq) |
| status | String | status | VARCHAR(100) | NO | UNIQUE, Indexed |
| statusDescription | String | status_description | VARCHAR(255) | NO | |

Sample data: Not empty, Empty, Reserved

### 6. RoomEntity (`room`)

| Field | Java Type | DB Column | DB Type | Nullable | Constraints |
|-------|-----------|-----------|---------|----------|-------------|
| id | Long | id | BIGINT | NO | PK (sequence: room_seq) |
| roomStatus | RoomStatusEntity | room_status_id | BIGINT | NO | FK → room_status.id, Indexed |
| numberOfPeople | Integer | number_of_people | INT | NO | |
| description | String | description | VARCHAR(255) | NO | |

Relationship: `@ManyToOne` → RoomStatusEntity

### 7. RoomTypeEntity (`room_type`)

| Field | Java Type | DB Column | DB Type | Nullable | Constraints |
|-------|-----------|-----------|---------|----------|-------------|
| id | Long | id | BIGINT | NO | PK (sequence: room_type_seq) |
| description | String | description | VARCHAR(255) | NO | UNIQUE |
| multiplier | Integer | multiplier | INT | NO | |

Sample data: Basic (1x), Premium (2x), Luxury (3x)

### 8. RateEntity (`rate`)

| Field | Java Type | DB Column | DB Type | Nullable | Constraints |
|-------|-----------|-----------|---------|----------|-------------|
| id | Long | id | BIGINT | NO | PK (sequence: rate_seq) |
| room | RoomEntity | room_id | BIGINT | NO | FK → room.id, Indexed |
| roomType | RoomTypeEntity | room_type_id | BIGINT | NO | FK → room_type.id, Indexed |
| defaultRate | Long | default_rate | BIGINT | NO | |

Relationships: `@ManyToOne` → RoomEntity, `@ManyToOne` → RoomTypeEntity

### 9. ReservationStatusEntity (`reservation_status`)

| Field | Java Type | DB Column | DB Type | Nullable | Constraints |
|-------|-----------|-----------|---------|----------|-------------|
| id | Long | id | BIGINT | NO | PK (sequence: reservation_status_seq) |
| status | String | status | VARCHAR(255) | NO | UNIQUE, Indexed |

Sample data: New, Finished, Canceled

### 10. ReservationEntity (`reservation`)

| Field | Java Type | DB Column | DB Type | Nullable | Constraints |
|-------|-----------|-----------|---------|----------|-------------|
| id | Long | id | BIGINT | NO | PK (sequence: reservation_seq) |
| reservationStatus | ReservationStatusEntity | reservation_status_id | BIGINT | NO | FK → reservation_status.id, Indexed |
| payment | PaymentEntity | payment_id | BIGINT | NO | FK → payment.id, Indexed |
| client | ClientEntity | client_id | BIGINT | NO | FK → client.id, Indexed |
| fromDate | Date | from_date | TIMESTAMP | NO | Indexed |
| toDate | Date | to_date | TIMESTAMP | NO | Indexed |
| reservationDate | Date | reservation_date | TIMESTAMP | NO | |
| amount | Long | amount | BIGINT | NO | |

Relationships: `@ManyToOne` → ReservationStatusEntity, PaymentEntity, ClientEntity
Date handling: defensive copying in constructor and all date getters

### 11. RoomXReservationEntity (`room_x_reservation`)

**Does NOT extend BaseEntity** — uses `@EmbeddedId` composite key.

| Field | Java Type | DB Column | DB Type | Nullable | Constraints |
|-------|-----------|-----------|---------|----------|-------------|
| roomXReservationPK | RoomXReservationPK | (composite) | — | NO | PK (room_id + reservation_id) |
| roomPrice | Integer | room_price | INT | NO | |

### 12. RoomXReservationPK (`@Embeddable`)

| Field | Java Type | DB Column | Constraints |
|-------|-----------|-----------|-------------|
| room | RoomEntity | room_id | FK → room.id, Indexed |
| reservation | ReservationEntity | reservation_id | FK → reservation.id, Indexed |

PK constraint: `reservation_id_room_id_pkey`

## Entity Relationship Diagram

```
AddressEntity (1) ◄────(*) ClientEntity
                              │
PaymentMethodEntity (1) ◄──(*) PaymentEntity
                                    │
ReservationStatusEntity (1) ◄──(*) ReservationEntity ──(*)► ClientEntity
                                    │
                        RoomXReservationEntity (junction)
                           │                │
                    RoomEntity (1)    ReservationEntity (1)
                       │
              RoomStatusEntity (1) ◄──(*) RoomEntity
              RoomTypeEntity (1) ◄──(*) RateEntity ──(*)► RoomEntity
```

## Database Views

| View | Purpose | Joins |
|------|---------|-------|
| v_client_basic_information | Client name, surname, city | client LEFT JOIN address |
| v_number_of_empty_rooms | Empty room count by status | room → rate → room_type → room_status |
| v_client_reservations | Client email + reservation count | client LEFT JOIN reservation |

## Report DTOs (Java Records)

| DTO | Fields | Source Query |
|-----|--------|-------------|
| ClientReservationCountDto | name, email, count | JPQL GROUP BY/HAVING (≥3 reservations) |
| PaymentMethodCountDto | name, count | JPQL GROUP BY payment method |
| RoomStatusesCountDto | status, count | JPQL GROUP BY room status |

## Transaction Annotations

- `@TransactionalWrite` = `@Transactional(rollbackFor = Exception.class)` — used on save/remove methods
- `@TransactionalReadOnly` = `@Transactional(readOnly = true)` — used on findAll/query methods
