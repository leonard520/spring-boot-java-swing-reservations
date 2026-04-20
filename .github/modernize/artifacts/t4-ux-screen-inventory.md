# Screen Inventory — Swing Reservation System

## Navigation Hierarchy

```
┌─────────────────────────────────────────────────┐
│ Main Menu (MainMenuFrame)                       │
│   ┌──────────┐  ┌──────────┐                    │
│   │  Forms   │  │ Reports  │                    │
│   └────┬─────┘  └────┬─────┘                    │
└────────┼──────────────┼─────────────────────────┘
         │              │
    ┌────▼────┐    ┌────▼────┐
    │ Forms   │    │ Reports │
    │ Menu    │    │ Menu    │
    │(11 btns)│    │(3 btns) │
    └────┬────┘    └────┬────┘
         │              │
    11 CRUD         3 Report
    Screens         Screens
```

---

## Tier 1: Main Menu

### S-01: Main Menu Window

| Property | Value |
|----------|-------|
| Class | `MainMenuFrame extends JFrame` |
| Title | "Hotel reservations" |
| Layout | `GridLayout(1, 2, 20, 20)` |
| Sizing | `pack()` — auto-sized, non-resizable, centered |
| Close | `EXIT_ON_CLOSE` (terminates application) |

**Components:**
| # | Component | Label | Action |
|---|-----------|-------|--------|
| 1 | JButton `formsBtn` | "Forms" | Opens Forms Menu (S-02) |
| 2 | JButton `reportsBtn` | "Reports" | Opens Reports Menu (S-03) |

**Accessibility notes:** No keyboard mnemonics or shortcuts. Tab order follows left-to-right button layout.

---

## Tier 2: Menu Windows

### S-02: Forms Menu Window

| Property | Value |
|----------|-------|
| Class | `FormsFrame extends JFrame` |
| Title | "Forms" |
| Layout | `GridLayout(6, 2, 20, 20)` |
| Sizing | `pack()` — auto-sized, non-resizable, centered |
| Close | `DISPOSE_ON_CLOSE` |

**Components (11 buttons in 6×2 grid):**
| # | Button | Label | Opens Screen |
|---|--------|-------|-------------|
| 1 | `addressesBtn` | "Addresses" | S-10 Address CRUD |
| 2 | `clientBtn` | "Clients" | S-20 Client CRUD |
| 3 | `reservationStatusBtn` | "Reservation statuses" | S-30 Reservation Status CRUD |
| 4 | `paymentMethodBtn` | "Payment methods" | S-40 Payment Method CRUD |
| 5 | `paymentBtn` | "Payments" | S-50 Payment CRUD |
| 6 | `reservationBtn` | "Reservations" | S-60 Reservation CRUD |
| 7 | `roomStatusBtn` | "Room statuses" | S-70 Room Status CRUD |
| 8 | `roomTypeBtn` | "Room types" | S-80 Room Type CRUD |
| 9 | `roomBtn` | "Rooms" | S-90 Room CRUD |
| 10 | `rateBtn` | "Rates" | S-100 Rate CRUD |
| 11 | `roomXReservationBtn` | "Rooms reservations" | S-110 Room×Reservation CRUD |

**Note:** Grid has 12 cells (6×2) but only 11 buttons — one cell is empty.

### S-03: Reports Menu Window

| Property | Value |
|----------|-------|
| Class | `ReportsFrame extends JFrame` |
| Title | "Reports" |
| Layout | `GridLayout(3, 1, 20, 20)` |
| Sizing | `pack()` — auto-sized, non-resizable, centered |
| Close | `DISPOSE_ON_CLOSE` |

**Components (3 buttons stacked vertically):**
| # | Button | Label | Opens Screen |
|---|--------|-------|-------------|
| 1 | `paymentMethodReportBtn` | "Payment methods" | S-R1 Payment Report |
| 2 | `roomStatusesReportBtn` | "Room statuses" | S-R2 Room Status Report |
| 3 | `clientReservationsReportBtn` | "Client's reservations" | S-R3 Client Reservations Report |

---

## Tier 3: CRUD Screens (Table + Modal Dialog pairs)

Each CRUD screen consists of:
- **Table Frame** (JFrame): read-only data grid + Add/Remove buttons
- **Add Modal** (JDialog): form for creating new entities

### S-10: Address CRUD

#### S-10a: Address Table

| Property | Value |
|----------|-------|
| Class | `AddressTableFrame extends JFrame` |
| Title | "Addresses" |
| Dimensions | 500 × 300 px |
| Layout | `BorderLayout` (CENTER: table, SOUTH: buttons) |
| Close | `DISPOSE_ON_CLOSE` |

**Table columns (5):**
| # | Column Header | Data Source | Type |
|---|--------------|-------------|------|
| 1 | "Street" | `address.getStreet()` | String |
| 2 | "House number" | `address.getHouseNumber()` | String |
| 3 | "Flat number" | `address.getFlatNumber()` | String |
| 4 | "City" | `address.getCity()` | String |
| 5 | "Post code" | `address.getPostalCode()` | String |

**Buttons:** Add, Remove

#### S-10b: Add Address Modal

| Property | Value |
|----------|-------|
| Class | `AddAddressFrame extends JDialog` |
| Title | "Adding address" |
| Modal | Yes |
| Layout | `BorderLayout` (CENTER: form, SOUTH: buttons) |
| Sizing | `pack()` |

**Form fields (5):**
| # | Label | Input Type | Variable | Width |
|---|-------|-----------|----------|-------|
| 1 | "Street" | JTextField | `streetTF` | 20 cols |
| 2 | "House number" | JTextField | `houseNumberTF` | 20 cols |
| 3 | "Flat number" | JTextField | `flatNumberTF` | 20 cols |
| 4 | "City" | JTextField | `cityTF` | 20 cols |
| 5 | "Post code" | JTextField | `postalCodeTF` | 20 cols |

**Buttons:** Add (save), Cancel
**Validation:** All fields required (non-empty)

---

### S-20: Client CRUD

#### S-20a: Client Table

| Property | Value |
|----------|-------|
| Class | `ClientFrame extends JFrame` |
| Title | "Clients" |
| Dimensions | 750 × 340 px |
| Layout | `BorderLayout` |
| Close | `DISPOSE_ON_CLOSE` |

**Table columns (6):**
| # | Column Header | Data Source | Type |
|---|--------------|-------------|------|
| 1 | "Name" | `client.getName()` | String |
| 2 | "Surname" | `client.getSurname()` | String |
| 3 | "Pesel" | `client.getPesel()` | String |
| 4 | "Phone number" | `client.getPhoneNumber()` | String |
| 5 | "E-mail" | `client.getEmail()` | String |
| 6 | "Address" | `client.getAddress()` | AddressEntity (toString) |

**Buttons:** Add, Remove

#### S-20b: Add Client Modal

| Property | Value |
|----------|-------|
| Class | `AddClientFrame extends JDialog` |
| Title | "Adding client" |
| Modal | Yes |
| Close | `HIDE_ON_CLOSE` (preserves state) |

**Form fields (6):**
| # | Label | Input Type | Variable | Notes |
|---|-------|-----------|----------|-------|
| 1 | "Name" | JTextField | `nameTF` | 20 cols |
| 2 | "Surname" | JTextField | `surnameTF` | 20 cols |
| 3 | "Pesel" | JTextField | `peselTF` | 20 cols |
| 4 | "Phone number" | JTextField | `phoneNumberTF` | 20 cols |
| 5 | "E-mail" | JTextField | `emailTF` | 20 cols |
| 6 | "Address" | JComboBox | `addressCB` | Populated from AddressEntity list |

**Buttons:** Add (save), Cancel
**Validation:** All fields required; PESEL must be exactly 11 characters.

---

### S-30: Reservation Status CRUD

#### S-30a: Reservation Status Table

| Property | Value |
|----------|-------|
| Dimensions | 500 × 300 px |
| Title | "Reservation statuses" |

**Table columns (1):**
| # | Column Header | Data Source | Type |
|---|--------------|-------------|------|
| 1 | "Reservation status" | `reservationStatus.getStatus()` | String |

#### S-30b: Add Reservation Status Modal

| Title | "Adding address" (BUG: should be "Adding reservation statuses") |

**Form fields (1):**
| # | Label | Input Type | Variable |
|---|-------|-----------|----------|
| 1 | "Reservation status" | JTextField | `reservationStatusTF` |

**Validation:** Status text required.

---

### S-40: Payment Method CRUD

#### S-40a: Payment Method Table

| Property | Value |
|----------|-------|
| Dimensions | 500 × 300 px |
| Title | "Payment methods" |

**Table columns (1):**
| # | Column Header | Data Source | Type |
|---|--------------|-------------|------|
| 1 | "Payment method" | `paymentMethod.getName()` | String |

#### S-40b: Add Payment Method Modal

| Title | "Adding payment methods" |

**Form fields (1):**
| # | Label | Input Type | Variable |
|---|-------|-----------|----------|
| 1 | "Payment method" | JTextField | `paymentMethodTF` |

**Validation:** Name required.

---

### S-50: Payment CRUD

#### S-50a: Payment Table

| Property | Value |
|----------|-------|
| Dimensions | 500 × 300 px |
| Title | "Payments" |

**Table columns (3):**
| # | Column Header | Data Source | Type |
|---|--------------|-------------|------|
| 1 | "Payment method" | `payment.getPaymentMethod()` | PaymentMethodEntity (toString) |
| 2 | "Value" | `payment.getValue()` | Long |
| 3 | "Date of payment" | formatted via DateFormatterService | String ("dd-MM-yyyy") |

#### S-50b: Add Payment Modal

| Title | "Adding payments" |

**Form fields (3):**
| # | Label | Input Type | Variable | Notes |
|---|-------|-----------|----------|-------|
| 1 | "Payment method" | JComboBox | inline | PaymentMethodEntity dropdown |
| 2 | "Value" | JTextField | `valueTF` | Parsed as Long |
| 3 | "Date of payment" | JDateChooser | `dateOfPaymentDC` | `com.toedter.calendar` date picker |

**Validation:** Payment method required, value > 0, date required.

---

### S-60: Reservation CRUD

#### S-60a: Reservation Table

| Property | Value |
|----------|-------|
| Dimensions | **900 × 300 px** (widest table) |
| Title | "Reservations" |

**Table columns (7):**
| # | Column Header | Data Source | Type |
|---|--------------|-------------|------|
| 1 | "Reservation Status" | `reservation.getReservationStatus()` | ReservationStatusEntity (toString) |
| 2 | "Payment" | `reservation.getPayment()` | PaymentEntity (toString → method name) |
| 3 | "Client" | `reservation.getClient()` | ClientEntity (toString → "name surname") |
| 4 | "From Date" | formatted via DateFormatterService | String ("dd-MM-yyyy") |
| 5 | "To Date" | formatted via DateFormatterService | String ("dd-MM-yyyy") |
| 6 | "Reservation Date" | formatted via DateFormatterService | String ("dd-MM-yyyy") |
| 7 | "Sum" | `reservation.getAmount()` | Long |

#### S-60b: Add Reservation Modal

| Title | "Adding reservations" |

**Form fields (6):**
| # | Label | Input Type | Variable | Notes |
|---|-------|-----------|----------|-------|
| 1 | "Reservation status" | JComboBox | `reservationStatusCB` | ReservationStatusEntity dropdown |
| 2 | "Payment" | JComboBox | `paymentCB` | PaymentEntity dropdown |
| 3 | "Client" | JComboBox | `clientCB` | ClientEntity dropdown |
| 4 | "From" | JDateChooser | `dateFromDC` | Date picker |
| 5 | "To" | JDateChooser | `dateToDC` | Date picker |
| 6 | "Sum" | JTextField | `amountTF` | Parsed as Long |

**Validation:** All fields required, amount > 0, fromDate < toDate. Reservation date auto-set to current date.

---

### S-70: Room Status CRUD

#### S-70a: Room Status Table

| Property | Value |
|----------|-------|
| Dimensions | 500 × 300 px |
| Title | "Room statuses" |

**Table columns (2):**
| # | Column Header | Data Source | Type |
|---|--------------|-------------|------|
| 1 | "Room status" | `roomStatus.getStatus()` | String |
| 2 | "Room status description" | `roomStatus.getStatusDescription()` | String |

#### S-70b: Add Room Status Modal

| Title | "Adding room statuses" |

**Form fields (2):**
| # | Label | Input Type | Variable |
|---|-------|-----------|----------|
| 1 | "Room status" | JTextField | `roomStatusTF` |
| 2 | "Room status description" | JTextField | `roomStatusDescriptionTF` |

**Validation:** Both fields required.

---

### S-80: Room Type CRUD

#### S-80a: Room Type Table

| Property | Value |
|----------|-------|
| Dimensions | 500 × 300 px |
| Title | "Room types" |

**Table columns (2):**
| # | Column Header | Data Source | Type |
|---|--------------|-------------|------|
| 1 | "Room type" | `roomType.getDescription()` | String |
| 2 | "Multiplier" | `roomType.getMultiplier()` | Integer |

#### S-80b: Add Room Type Modal

| Title | "Adding room types" |

**Form fields (2):**
| # | Label | Input Type | Variable | Notes |
|---|-------|-----------|----------|-------|
| 1 | "Room type description" | JTextField | `descriptionTF` | 20 cols |
| 2 | "Multiplier" | JSpinner | `multiplierJS` | Range: 1–10, step 1 |

**Validation:** Description required, multiplier > 0.

---

### S-90: Room CRUD

#### S-90a: Room Table

| Property | Value |
|----------|-------|
| Dimensions | 500 × 300 px |
| Title | "Rooms" |

**Table columns (3):**
| # | Column Header | Data Source | Type |
|---|--------------|-------------|------|
| 1 | "Room status" | `room.getRoomStatus()` | RoomStatusEntity (toString) |
| 2 | "Number of people" | `room.getNumberOfPeople()` | Integer |
| 3 | "Description" | `room.getDescription()` | String |

#### S-90b: Add Room Modal

| Title | "Adding rooms" |

**Form fields (3):**
| # | Label | Input Type | Variable | Notes |
|---|-------|-----------|----------|-------|
| 1 | "Room status" | JComboBox | `roomStatusCB` | RoomStatusEntity dropdown |
| 2 | "Number of people" | JSpinner | `numberOfPeopleJS` | Range: 1–5, step 1 |
| 3 | "Description" | JTextField | `descriptionTf` | 20 cols |

**Validation:** Room status required, numberOfPeople > 0, description required.

---

### S-100: Rate CRUD

#### S-100a: Rate Table

| Property | Value |
|----------|-------|
| Dimensions | 500 × 300 px |
| Title | "Rates" |

**Table columns (3):**
| # | Column Header | Data Source | Type |
|---|--------------|-------------|------|
| 1 | "Room" | `rate.getRoom()` | RoomEntity (toString → description) |
| 2 | "Room type" | `rate.getRoomType()` | RoomTypeEntity (toString → description) |
| 3 | "Basic rate" | `rate.getDefaultRate()` | Long |

#### S-100b: Add Rate Modal

| Title | "Adding rates" |

**Form fields (3):**
| # | Label | Input Type | Variable | Notes |
|---|-------|-----------|----------|-------|
| 1 | "Room" | JComboBox | inline | RoomEntity dropdown |
| 2 | "Room type" | JComboBox | inline | RoomTypeEntity dropdown |
| 3 | "Basic rate" | JTextField | `rateTF` | Parsed as Long |

**Validation:** Room required, room type required, rate > 0.

---

### S-110: Room × Reservation CRUD (Junction)

#### S-110a: Room × Reservation Table

| Property | Value |
|----------|-------|
| Dimensions | 500 × 300 px |
| Title | "Room X Reservations" |

**Table columns (3):**
| # | Column Header | Data Source | Type |
|---|--------------|-------------|------|
| 1 | "Room" | `roomXReservation.getReservation()` | ReservationEntity (toString → client name) |
| 2 | "Room Type" | `roomXReservation.getRoom()` | RoomEntity (toString → description) |
| 3 | "Basic Rate" | `roomXReservation.getRoomPrice()` | Integer |

**Note:** Column headers are misleading — column 1 shows Reservation (not Room), column 2 shows Room (not Room Type). This appears to be a display bug in the legacy code.

#### S-110b: Add Room × Reservation Modal

| Title | "Adding room reservations" |

**Form fields (3):**
| # | Label | Input Type | Variable | Notes |
|---|-------|-----------|----------|-------|
| 1 | "Reservation" | JComboBox | `reservationCB` | ReservationEntity dropdown (shows client name) |
| 2 | "Room" | JComboBox | `roomCB` | RoomEntity dropdown |
| 3 | "Price" | JTextField | `priceTF` | Parsed as Integer |

**Validation:** Reservation required, room required (checked twice), price > 0.
**Special:** Uses composite primary key `RoomXReservationPK(room, reservation)`.

---

## Tier 3: Report Screens (Read-Only)

### S-R1: Payment Method Report

| Property | Value |
|----------|-------|
| Dimensions | 500 × 300 px |
| Title | "Payment methods" |
| Data Source | `PaymentMethodService.getPaymentMethodCount()` |

**Table columns (2):**
| # | Column Header | Data Source | Type |
|---|--------------|-------------|------|
| 1 | "Payment method" | `dto.name()` | String |
| 2 | "Payment count" | `dto.count()` | Long |

No buttons. Read-only display.

### S-R2: Room Status Report

| Property | Value |
|----------|-------|
| Dimensions | 500 × 300 px |
| Title | "Room statuses" |
| Data Source | `RoomStatusService.getRoomStatusesCount()` |

**Table columns (2):**
| # | Column Header | Data Source | Type |
|---|--------------|-------------|------|
| 1 | "Room status" | `dto.status()` | String |
| 2 | "Number of count" | `dto.count()` | Long |

No buttons. Read-only display.

### S-R3: Client Reservations Report

| Property | Value |
|----------|-------|
| Dimensions | 500 × 300 px |
| Title | "Client's reservations" |
| Data Source | `ClientService.getClientReservationsCount()` |

**Table columns (3):**
| # | Column Header | Data Source | Type |
|---|--------------|-------------|------|
| 1 | "Name" | `dto.name()` | String |
| 2 | "E-mail" | `dto.email()` | String |
| 3 | "Number of reservations" | `dto.count()` | Long |

No buttons. Read-only display.
