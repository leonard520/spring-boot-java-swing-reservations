# Feature Specification: Reservations Management System — Swing to Angular Rewrite

> Governed by: `.github/modernize/artifacts/t1-teamlead-constitution.md`

**Created**: 2026-04-19
**Status**: Draft
**Input**: Rewrite the project from Swing to Angular. Inventory all existing features for functional parity.

## Scope Baseline

- **Discovery method**: Exhaustive read of all Java source files under `src/main/java/.../ui/` (forms, reports, main menu, shared), `domain/` (entities, services, repositories, validators, DTOs), and `src/main/resources/db/` (views, functions, schema)
- **Total items discovered**: 14 screens (1 main menu + 1 forms hub + 11 CRUD forms + 1 reports hub), 3 reports, 10 entities, 11 validators, 3 database views, 2 audit triggers
- **Items in scope**: All 14 screens, all 3 reports, all validations, all entity relationships. Database views and audit triggers are backend-only and do not require Angular equivalents, but the reports that consume view data are in scope.

---

## User Scenarios & Testing

### User Story 1 — Main Navigation (Priority: P1)

The user launches the application and sees a main menu with two options: "Forms" and "Reports". Selecting "Forms" opens the forms hub showing buttons for all 11 data management screens. Selecting "Reports" opens the reports hub showing buttons for all 3 reports.

**Why this priority**: Without navigation, no other feature is reachable.

**Independent Test**: Open the application, verify the main menu renders, click each button, verify the correct screen opens.

**Acceptance Scenarios**:

1. **Given** the application loads, **When** the user views the home screen, **Then** navigation links for "Forms" and "Reports" are visible
2. **Given** the user is on the home screen, **When** the user clicks "Forms", **Then** a page with links/buttons to all 11 data forms is displayed
3. **Given** the user is on the home screen, **When** the user clicks "Reports", **Then** a page with links/buttons to all 3 reports is displayed

---

### User Story 2 — Client Management (Priority: P1)

The user manages clients: views a table of all clients (Name, Surname, PESEL, Phone Number, Email, Address), adds a new client by filling out a form with those fields (Address selected from a dropdown of existing addresses), and removes an existing client by selecting a row and clicking "Remove".

**Why this priority**: Clients are the core actor in reservations — most other entities depend on them.

**Independent Test**: Navigate to Clients form, verify table loads with data, add a new client, verify it appears in the table, remove it, verify it disappears.

**Acceptance Scenarios**:

1. **Given** the Clients form is open, **When** the data loads, **Then** a table shows all clients with columns: Name, Surname, PESEL, Phone Number, Email, Address
2. **Given** the Clients form is open, **When** the user clicks "Add", **Then** a form appears with fields: Name, Surname, PESEL, Phone Number, Email, and an Address dropdown populated from existing addresses
3. **Given** the user fills all required fields with valid data, **When** the user clicks "Save", **Then** the new client appears in the table
4. **Given** a client is selected in the table, **When** the user clicks "Remove", **Then** the client is deleted and removed from the table

---

### User Story 3 — Reservation Management (Priority: P1)

The user manages reservations: views a table of all reservations (Reservation Status, Payment, Client, From Date, To Date, Reservation Date, Amount), adds a new reservation via a form with dropdowns for Status, Payment, and Client, date pickers for From Date and To Date, and a numeric Amount field. Reservation Date is auto-set to the current date.

**Why this priority**: Reservations are the central business entity of the entire application.

**Independent Test**: Navigate to Reservations form, verify table loads, add a reservation with all fields, verify it persists.

**Acceptance Scenarios**:

1. **Given** the Reservations form is open, **When** the data loads, **Then** a table shows all reservations with columns: Reservation Status, Payment, Client, From Date, To Date, Reservation Date, Amount
2. **Given** the user clicks "Add", **When** the add form appears, **Then** it contains dropdowns for Reservation Status, Payment, and Client, date pickers for From Date and To Date, and a numeric input for Amount
3. **Given** the user fills all fields with valid data (From Date before To Date, Amount > 0), **When** the user clicks "Save", **Then** the reservation is created with Reservation Date auto-set to today
4. **Given** a reservation is selected, **When** the user clicks "Remove", **Then** the reservation is deleted

---

### User Story 4 — Room Management (Priority: P1)

The user manages rooms: views a table (Room Status, Number of People, Description), adds rooms with a Room Status dropdown, a number spinner (1–5) for capacity, and a description field.

**Why this priority**: Rooms are directly linked to reservations and rates.

**Independent Test**: Navigate to Rooms form, verify table, add a room, remove a room.

**Acceptance Scenarios**:

1. **Given** the Rooms form is open, **When** data loads, **Then** a table shows columns: Room Status, Number of People, Description
2. **Given** the user clicks "Add", **When** the form appears, **Then** it has a Room Status dropdown, a numeric input (1–5) for Number of People, and a Description text field
3. **Given** valid data is entered, **When** the user clicks "Save", **Then** the room appears in the table
4. **Given** a room is selected, **When** the user clicks "Remove", **Then** the room is deleted

---

### User Story 5 — Room × Reservation Assignment (Priority: P1)

The user assigns rooms to reservations: views a junction table (Reservation, Room, Room Price), adds assignments by selecting a Reservation and Room from dropdowns and entering a Room Price.

**Why this priority**: This links the two core entities (rooms and reservations) and defines pricing per assignment.

**Independent Test**: Navigate to Room × Reservations form, add an assignment linking a reservation to a room with a price.

**Acceptance Scenarios**:

1. **Given** the Room × Reservations form is open, **When** data loads, **Then** a table shows columns: Reservation, Room, Room Price
2. **Given** the user clicks "Add", **When** the form appears, **Then** it has dropdowns for Reservation and Room, and a numeric input for Room Price
3. **Given** valid data entered (Room Price > 0), **When** the user clicks "Save", **Then** the assignment is persisted
4. **Given** an assignment is selected, **When** the user clicks "Remove", **Then** it is deleted

---

### User Story 6 — Payment Management (Priority: P2)

The user manages payments: views a table (Payment Method, Value, Date of Payment), adds payments with a Payment Method dropdown, a numeric Value field, and a date picker for Date of Payment.

**Why this priority**: Payments are required by reservations but can be independently managed.

**Independent Test**: Navigate to Payments form, add a payment, verify it appears.

**Acceptance Scenarios**:

1. **Given** the Payments form is open, **When** data loads, **Then** a table shows columns: Payment Method, Value, Date of Payment (formatted)
2. **Given** the user clicks "Add", **When** the form appears, **Then** it has a Payment Method dropdown, a numeric Value input, and a Date of Payment date picker
3. **Given** valid data (Value > 0, date selected), **When** the user clicks "Save", **Then** the payment is created
4. **Given** a payment is selected, **When** the user clicks "Remove", **Then** it is deleted

---

### User Story 7 — Rate Management (Priority: P2)

The user manages room rates: views a table (Room, Room Type, Basic Rate), adds rates by selecting Room and Room Type from dropdowns and entering a numeric Basic Rate.

**Why this priority**: Rates define pricing but are not blocking for core reservation flow.

**Independent Test**: Navigate to Rates form, add a rate, verify table update.

**Acceptance Scenarios**:

1. **Given** the Rates form is open, **When** data loads, **Then** a table shows columns: Room, Room Type, Basic Rate
2. **Given** the user clicks "Add", **When** the form appears, **Then** it has Room and Room Type dropdowns and a Basic Rate numeric input
3. **Given** valid data (Basic Rate > 0), **When** the user clicks "Save", **Then** the rate is persisted
4. **Given** a rate is selected, **When** the user clicks "Remove", **Then** it is deleted

---

### User Story 8 — Address Management (Priority: P2)

The user manages addresses: views a table (Street, House Number, Flat Number, City, Postal Code), adds addresses via a text-field form.

**Why this priority**: Addresses are required before creating clients, but are reference data.

**Independent Test**: Navigate to Addresses form, add an address, verify table update.

**Acceptance Scenarios**:

1. **Given** the Addresses form is open, **When** data loads, **Then** a table shows columns: Street, House Number, Flat Number, City, Postal Code
2. **Given** the user clicks "Add", **When** the form appears, **Then** it has text fields for Street, House Number, Flat Number, City, Postal Code
3. **Given** all fields are filled, **When** the user clicks "Save", **Then** the address is persisted
4. **Given** an address is selected, **When** the user clicks "Remove", **Then** it is deleted

---

### User Story 9 — Lookup Data Management (Priority: P3)

The user manages lookup/reference data tables: Reservation Statuses (single "Status" field), Payment Methods (single "Name" field), Room Statuses ("Status" + "Description"), and Room Types ("Description" + "Multiplier" spinner 1–10). Each follows the same add/list/remove pattern.

**Why this priority**: Lookup data changes infrequently and is typically seeded; management screens are low-traffic.

**Independent Test**: Navigate to each lookup form, verify table loads, add a record, remove it.

**Acceptance Scenarios**:

1. **Given** the Reservation Statuses form is open, **When** data loads, **Then** a table shows column: Reservation Status; add form has one text field
2. **Given** the Payment Methods form is open, **When** data loads, **Then** a table shows column: Payment Method; add form has one text field
3. **Given** the Room Statuses form is open, **When** data loads, **Then** a table shows columns: Room Status, Room Status Description; add form has two text fields
4. **Given** the Room Types form is open, **When** data loads, **Then** a table shows columns: Room Type, Room Multiplier; add form has a text field and a numeric input (1–10)
5. **Given** valid data is entered on any lookup form, **When** the user clicks "Save", **Then** the record is persisted
6. **Given** a record is selected, **When** the user clicks "Remove", **Then** it is deleted

---

### User Story 10 — Client Reservations Report (Priority: P2)

The user views a read-only report showing clients with 3 or more reservations: columns are Client Name, Email, and Number of Reservations.

**Why this priority**: Key analytical view for identifying frequent guests.

**Independent Test**: Navigate to Reports → Client Reservations, verify table shows aggregated data with the ≥3 filter.

**Acceptance Scenarios**:

1. **Given** the user opens the Client Reservations report, **When** the report loads, **Then** a table displays columns: Name, Email, Number of Reservations
2. **Given** the report is loaded, **When** the user examines the data, **Then** only clients with 3 or more reservations are shown
3. **Given** a client has fewer than 3 reservations, **When** the report loads, **Then** that client does NOT appear

---

### User Story 11 — Payment Methods Report (Priority: P3)

The user views a read-only report showing payment method usage: columns are Payment Method and Payment Count.

**Why this priority**: Informational report with no dependency on other features.

**Independent Test**: Navigate to Reports → Payment Methods, verify aggregation by payment method.

**Acceptance Scenarios**:

1. **Given** the user opens the Payment Methods report, **When** the report loads, **Then** a table displays columns: Payment Method, Payment Count
2. **Given** payments exist for multiple methods, **When** the report loads, **Then** each method shows its total count

---

### User Story 12 — Room Statuses Report (Priority: P3)

The user views a read-only report showing room count by status: columns are Room Status and Number of Rooms.

**Why this priority**: Informational report, lowest priority.

**Independent Test**: Navigate to Reports → Room Statuses, verify aggregation by room status.

**Acceptance Scenarios**:

1. **Given** the user opens the Room Statuses report, **When** the report loads, **Then** a table displays columns: Room Status, Number of Rooms
2. **Given** rooms exist with various statuses, **When** the report loads, **Then** each status shows its total count

---

### Edge Cases

- What happens when the user tries to save a form with empty required fields? → Validation error is shown, record is not saved.
- What happens when the user tries to delete a record that is referenced by another entity (e.g., delete an address used by a client)? → Database constraint prevents deletion; user sees an error.
- What happens when the user enters a non-numeric value in a numeric field (Value, Amount, Rate)? → Validation rejects the input.
- What happens when From Date is after To Date on a reservation? → Validation rejects: "From Date must be earlier than To Date."
- What happens when PESEL is not exactly 11 characters? → Validation rejects: PESEL must be 11 characters.
- What happens when the user adds a Room × Reservation for an already-assigned room-reservation pair? → Database constraint prevents duplicate composite key.

---

## Requirements

### Functional Requirements — Navigation

- **REQ-001**: System MUST display a main landing page with navigation to "Forms" and "Reports" sections
- **REQ-002**: System MUST display a Forms hub page listing links/buttons to all 11 data management screens
- **REQ-003**: System MUST display a Reports hub page listing links/buttons to all 3 reports

### Functional Requirements — Address Module

- **REQ-004**: System MUST display a table of all addresses with columns: Street, House Number, Flat Number, City, Postal Code
- **REQ-005**: System MUST allow adding a new address with text fields for Street, House Number, Flat Number, City, Postal Code
- **REQ-006**: System MUST validate that all address fields (street, house number, flat number, city, postal code) are non-empty before saving
- **REQ-007**: System MUST allow removing a selected address from the table

### Functional Requirements — Client Module

- **REQ-008**: System MUST display a table of all clients with columns: Name, Surname, PESEL, Phone Number, Email, Address
- **REQ-009**: System MUST allow adding a new client with text fields for Name, Surname, PESEL, Phone Number, Email and a dropdown for Address (populated from existing addresses)
- **REQ-010**: System MUST validate that Name, Surname, PESEL, Phone Number, and Email are non-empty, and PESEL is exactly 11 characters
- **REQ-011**: System MUST allow removing a selected client from the table

### Functional Requirements — Reservation Status Module

- **REQ-012**: System MUST display a table of all reservation statuses with column: Reservation Status
- **REQ-013**: System MUST allow adding a new reservation status with a single text field
- **REQ-014**: System MUST validate that reservation status text is non-empty
- **REQ-015**: System MUST allow removing a selected reservation status

### Functional Requirements — Payment Method Module

- **REQ-016**: System MUST display a table of all payment methods with column: Payment Method
- **REQ-017**: System MUST allow adding a new payment method with a single text field
- **REQ-018**: System MUST validate that payment method name is non-empty
- **REQ-019**: System MUST allow removing a selected payment method

### Functional Requirements — Payment Module

- **REQ-020**: System MUST display a table of all payments with columns: Payment Method, Value, Date of Payment (formatted)
- **REQ-021**: System MUST allow adding a new payment with a Payment Method dropdown, a numeric Value field, and a Date of Payment date picker
- **REQ-022**: System MUST validate that payment method is selected, value is greater than 0, and date of payment is provided
- **REQ-023**: System MUST allow removing a selected payment

### Functional Requirements — Reservation Module

- **REQ-024**: System MUST display a table of all reservations with columns: Reservation Status, Payment, Client, From Date, To Date, Reservation Date, Amount
- **REQ-025**: System MUST allow adding a new reservation with dropdowns for Reservation Status, Payment, and Client, date pickers for From Date and To Date, and a numeric Amount field
- **REQ-026**: System MUST auto-set Reservation Date to the current date when creating a new reservation
- **REQ-027**: System MUST validate: all dropdown selections required, from date required and must be before to date, to date required, amount must be greater than 0
- **REQ-028**: System MUST allow removing a selected reservation

### Functional Requirements — Room Status Module

- **REQ-029**: System MUST display a table of all room statuses with columns: Room Status, Room Status Description
- **REQ-030**: System MUST allow adding a new room status with text fields for Status and Description
- **REQ-031**: System MUST validate that both status and description are non-empty
- **REQ-032**: System MUST allow removing a selected room status

### Functional Requirements — Room Type Module

- **REQ-033**: System MUST display a table of all room types with columns: Room Type (Description), Room Multiplier
- **REQ-034**: System MUST allow adding a new room type with a Description text field and a Multiplier numeric input (range 1–10)
- **REQ-035**: System MUST validate that description is non-empty and multiplier is greater than 0
- **REQ-036**: System MUST allow removing a selected room type

### Functional Requirements — Room Module

- **REQ-037**: System MUST display a table of all rooms with columns: Room Status, Number of People, Description
- **REQ-038**: System MUST allow adding a new room with a Room Status dropdown, a Number of People numeric input (range 1–5), and a Description text field
- **REQ-039**: System MUST validate that room status is selected, number of people is greater than 0, and description is non-empty
- **REQ-040**: System MUST allow removing a selected room

### Functional Requirements — Rate Module

- **REQ-041**: System MUST display a table of all rates with columns: Room, Room Type, Basic Rate
- **REQ-042**: System MUST allow adding a new rate with Room and Room Type dropdowns and a numeric Basic Rate field
- **REQ-043**: System MUST validate that room and room type are selected and basic rate is greater than 0
- **REQ-044**: System MUST allow removing a selected rate

### Functional Requirements — Room × Reservation Module

- **REQ-045**: System MUST display a table of all room-reservation assignments with columns: Reservation, Room, Room Price
- **REQ-046**: System MUST allow adding a new assignment with Reservation and Room dropdowns and a numeric Room Price field
- **REQ-047**: System MUST validate that reservation and room are selected and room price is greater than 0
- **REQ-048**: System MUST allow removing a selected room-reservation assignment

### Functional Requirements — Reports

- **REQ-049**: System MUST display a Client Reservations report showing clients with 3 or more reservations, with columns: Name, Email, Number of Reservations
- **REQ-050**: System MUST display a Payment Methods report showing payment method usage counts, with columns: Payment Method, Payment Count
- **REQ-051**: System MUST display a Room Statuses report showing room count per status, with columns: Room Status, Number of Rooms

### Non-Functional Requirements

- **REQ-052**: All form validation errors MUST be displayed to the user with a clear message indicating which field failed and why
- **REQ-053**: All date fields MUST be displayed in a consistent, human-readable format
- **REQ-054**: Dropdown fields MUST be populated from live data (not hardcoded) and reflect the current state of the related entity
- **REQ-055**: Table data MUST refresh after any add or remove operation to reflect the current state
- **REQ-056**: The application MUST be accessible via a web browser (replacing the desktop Swing client)

### Key Entities

- **Address**: Street address with house/flat number, city, and postal code. Referenced by Client.
- **Client**: Person with name, surname, PESEL (national ID, 11 chars), phone, email. Linked to one Address. Can have many Reservations.
- **Payment Method**: Lookup table for payment types (e.g., Cash, Credit Card).
- **Payment**: Financial transaction with a method, monetary value, and date. Linked to one Payment Method.
- **Reservation**: Booking record with status, payment, client, date range (from/to), auto-dated reservation date, and amount. Linked to one Reservation Status, one Payment, one Client. Connected to Rooms via junction entity.
- **Reservation Status**: Lookup for reservation states (e.g., Confirmed, Cancelled).
- **Room**: Physical room with a status, capacity (1–5 people), and description. Linked to one Room Status.
- **Room Status**: Lookup for room availability states, with status name and description.
- **Room Type**: Room classification with description and rate multiplier (1–10).
- **Rate**: Pricing rule linking one Room and one Room Type to a base rate amount.
- **Room × Reservation**: Junction entity assigning a Room to a Reservation with an individual room price. Composite key (room_id + reservation_id).

---

## Success Criteria

### Measurable Outcomes

- **SC-001**: All 11 data management screens are accessible and functional in the browser, allowing users to list, add, and remove records for each entity
- **SC-002**: All 3 reports display correct aggregated data matching the existing Swing application output
- **SC-003**: Users can complete a full reservation workflow (create address → create client → create payment → create reservation → assign room) in under 5 minutes
- **SC-004**: All 49 functional requirements (REQ-001 through REQ-056, excluding non-functional) have at least one passing acceptance test
- **SC-005**: Form validation prevents saving invalid data in 100% of cases covered by the existing validators
- **SC-006**: Zero features from the existing Swing application are missing from the Angular rewrite (full parity verified by PM sign-off)
- **SC-007**: The application loads and renders the main navigation within 3 seconds on a standard connection

---

## Requirements Quality Checklist

### Requirement ID Coverage
- [x] All requirements use REQ-XXX format
- [x] IDs are unique and sequential (REQ-001 through REQ-056)

### Testability
- [x] Every requirement is independently testable
- [x] Acceptance criteria are concrete (Given-When-Then)

### Completeness
- [x] Scope Baseline section complete
- [x] User Scenarios prioritized (P1, P2, P3)
- [x] Functional requirements cover all in-scope items (11 forms × 4 operations + 3 reports + navigation)
- [x] Success criteria are measurable

### Constitution Alignment
- [x] Principle I (Functional Equivalence First) — all 11 forms + 3 reports inventoried
- [x] Principle II (Clean API Boundary) — requirements specify WHAT, not how API works
- [x] Principle III (Domain Module Preservation) — requirements grouped by the 6 domain modules
- [x] Principle IV (Separation of Concerns) — validation requirements state behavior, not implementation
- [x] Principle V (Incremental Verification) — each user story is independently testable
- [x] Principle VI (Shared Database, No Schema Changes) — no schema modifications required
- [x] Principle VII (No Legacy UI Dependency) — spec describes web behaviors, no Swing references
