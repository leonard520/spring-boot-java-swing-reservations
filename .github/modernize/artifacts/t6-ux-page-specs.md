# Page-by-Page UI Specifications

> Source: t4-ux screen inventory + t3-pm feature spec. Every page maps to legacy screens (S-xx) and requirement IDs (REQ-xxx).

---

## Page Layout Shell (all pages)

All pages share a common application shell:

```
┌──────────────────────────────────────────────────────────────┐
│  HEADER BAR                                                  │
│  ┌──────────────────────────────────────────────────────────┐│
│  │ App Title: "Hotel Reservations"          [user-area]     ││
│  └──────────────────────────────────────────────────────────┘│
├────────────┬─────────────────────────────────────────────────┤
│ SIDEBAR    │  CONTENT AREA                                   │
│ NAV        │                                                 │
│            │  ┌───────────────────────────────────────────┐  │
│ Dashboard  │  │                                           │  │
│            │  │  (Page content rendered here via router)  │  │
│ ─ Forms ─  │  │                                           │  │
│ Addresses  │  │                                           │  │
│ Clients    │  │                                           │  │
│ Res.Status │  │                                           │  │
│ Pay.Method │  │                                           │  │
│ Payments   │  │                                           │  │
│ Reservat.  │  │                                           │  │
│ Room Stat. │  │                                           │  │
│ Room Types │  │                                           │  │
│ Rooms      │  │                                           │  │
│ Rates      │  │                                           │  │
│ Room×Res.  │  │                                           │  │
│            │  │                                           │  │
│ ─Reports─  │  │                                           │  │
│ Pay.Report │  │                                           │  │
│ Room Rpt   │  │                                           │  │
│ Client Rpt │  └───────────────────────────────────────────┘  │
├────────────┴─────────────────────────────────────────────────┤
│  FOOTER (optional): "© Hotel Reservations System"            │
└──────────────────────────────────────────────────────────────┘
```

**Shell Behaviors:**
- Sidebar: 240px wide on desktop, collapsible to icon-only (56px) on tablet, hidden behind hamburger menu on mobile (<768px)
- Active route highlighted in sidebar with contrasting background
- Header bar: fixed height 64px, app title left-aligned, stays visible on scroll
- Content area: scrollable, min-width 320px, max-width 1400px centered
- Sidebar groups: "Forms" section header (non-clickable) above the 11 CRUD links; "Reports" section header above the 3 report links

**REQ Coverage**: REQ-001 (main navigation), REQ-002 (forms access), REQ-003 (reports access)

---

## P-01: Dashboard Page

**Route**: `/` (redirect from root)
**Replaces**: S-01 Main Menu + S-02 Forms Menu + S-03 Reports Menu
**REQ**: REQ-001, REQ-002, REQ-003

The dashboard replaces the three-tier button-grid navigation of the legacy app. Since all navigation is now persistent in the sidebar, the dashboard provides a quick-access overview.

**Layout:**
```
┌─────────────────────────────────────────────────────┐
│  Page Title: "Dashboard"                            │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌─── Quick Actions ─────────────────────────────┐  │
│  │                                               │  │
│  │  [ + New Client ]  [ + New Reservation ]      │  │
│  │  [ + New Room ]    [ + New Payment ]          │  │
│  │                                               │  │
│  └───────────────────────────────────────────────┘  │
│                                                     │
│  ┌─── Forms ────────────────────────────────────┐   │
│  │  Addresses  Clients     Res.Statuses         │   │
│  │  Pay.Methods Payments   Reservations         │   │
│  │  Room Stat. Room Types  Rooms                │   │
│  │  Rates      Room×Res.                        │   │
│  └──────────────────────────────────────────────┘   │
│                                                     │
│  ┌─── Reports ──────────────────────────────────┐   │
│  │  Payment Methods  Room Statuses  Client Res. │   │
│  └──────────────────────────────────────────────┘   │
│                                                     │
└─────────────────────────────────────────────────────┘
```

**Content:**
- "Quick Actions" card: 4 shortcut buttons for the most common creation actions (Client, Reservation, Room, Payment). Each opens the respective add dialog directly.
- "Forms" card: Grid of 11 navigation tiles, one per CRUD entity. Each tile shows entity name and links to the list page.
- "Reports" card: Grid of 3 navigation tiles for the reports.

**Responsive:**
- Desktop (≥1200px): 4-column quick-actions, 4-column forms grid, 3-column reports grid
- Tablet (768–1199px): 2-column quick-actions, 3-column forms grid, 3-column reports grid
- Mobile (<768px): 1-column stacked, full-width cards

---

## P-10: Address List Page

**Route**: `/forms/addresses`
**Replaces**: S-10a Address Table
**REQ**: REQ-004, REQ-005, REQ-006, REQ-007

**Layout:**
```
┌─────────────────────────────────────────────────────┐
│  Page Title: "Addresses"       [ + Add Address ]    │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌─ Data Table ────────────────────────────────────┐│
│  │ Street  │ House # │ Flat # │ City  │ Post Code ││
│  ├─────────┼─────────┼────────┼───────┼───────────┤│
│  │ Main St │ 12      │ 3A     │ Warsw │ 00-001    ││
│  │ Oak Ave │ 5       │ —      │ Krakw │ 30-100    ││
│  │ ...     │         │        │       │           ││
│  └─────────────────────────────────────────────────┘│
│                                                     │
│  ┌─ Table Footer ──────────────────────────────────┐│
│  │ Showing 1-20 of N   [ < ] [ 1 ] [ 2 ] [ > ]   ││
│  └─────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────┘
```

**Table Columns (5):**
| # | Header | Data Field | Sortable | Alignment |
|---|--------|-----------|----------|-----------|
| 1 | Street | `street` | Yes | Left |
| 2 | House Number | `houseNumber` | Yes | Left |
| 3 | Flat Number | `flatNumber` | Yes | Left |
| 4 | City | `city` | Yes | Left |
| 5 | Postal Code | `postalCode` | Yes | Left |

**Actions:**
- "Add Address" button (top-right): Opens Add Address dialog
- Row hover: Show delete icon (trash) at row end
- Row click on delete icon: Opens confirmation dialog → on confirm, DELETE request → table refreshes
- No row click/edit (parity with legacy — add-only)

**Add Address Dialog** (replaces S-10b):
| Field | Label | Type | Validation | Error Message |
|-------|-------|------|------------|---------------|
| street | "Street" | Text input | Required, non-empty | "Street is required" |
| houseNumber | "House Number" | Text input | Required, non-empty | "House number is required" |
| flatNumber | "Flat Number" | Text input | Required, non-empty | "Flat number is required" |
| city | "City" | Text input | Required, non-empty | "City is required" |
| postalCode | "Postal Code" | Text input | Required, non-empty | "Postal code is required" |

**Dialog Buttons:** "Save" (primary), "Cancel" (secondary)
**On Save Success:** Dialog closes, table refreshes, success snackbar "Address created"
**On Save Validation Error:** Inline field errors shown, dialog stays open

---

## P-20: Client List Page

**Route**: `/forms/clients`
**Replaces**: S-20a Client Table
**REQ**: REQ-008, REQ-009, REQ-010, REQ-011

**Table Columns (6):**
| # | Header | Data Field | Sortable | Alignment |
|---|--------|-----------|----------|-----------|
| 1 | Name | `name` | Yes | Left |
| 2 | Surname | `surname` | Yes | Left |
| 3 | PESEL | `pesel` | No | Left |
| 4 | Phone Number | `phoneNumber` | No | Left |
| 5 | Email | `email` | Yes | Left |
| 6 | Address | `address` (display: `"{street} {houseNumber}/{flatNumber} {city} {postalCode}"`) | No | Left |

**Page Title**: "Clients"
**Add Button**: "+ Add Client"

**Add Client Dialog** (replaces S-20b):
| Field | Label | Type | Validation | Error Message |
|-------|-------|------|------------|---------------|
| name | "Name" | Text input | Required | "Name is required" |
| surname | "Surname" | Text input | Required | "Surname is required" |
| pesel | "PESEL" | Text input | Required, exactly 11 chars | "PESEL must be exactly 11 characters" |
| phoneNumber | "Phone Number" | Text input | Required | "Phone number is required" |
| email | "Email" | Text input | Required | "Email is required" |
| address | "Address" | Dropdown (entity) | Required selection | "Address is required" |

**Dropdown data source:** `GET /api/addresses` → display as `"{street} {houseNumber}/{flatNumber} {city} {postalCode}"`

---

## P-30: Reservation Status List Page

**Route**: `/forms/reservation-statuses`
**Replaces**: S-30a Reservation Status Table
**REQ**: REQ-012, REQ-013, REQ-014, REQ-015

**Table Columns (1):**
| # | Header | Data Field | Sortable | Alignment |
|---|--------|-----------|----------|-----------|
| 1 | Reservation Status | `status` | Yes | Left |

**Page Title**: "Reservation Statuses"
**Add Button**: "+ Add Reservation Status"

**Add Dialog** (replaces S-30b — fixes legacy title bug):
| Field | Label | Type | Validation | Error Message |
|-------|-------|------|------------|---------------|
| status | "Reservation Status" | Text input | Required | "Reservation status is required" |

**Dialog Title**: "Add Reservation Status" (FIXED from legacy "Adding address")

---

## P-40: Payment Method List Page

**Route**: `/forms/payment-methods`
**Replaces**: S-40a Payment Method Table
**REQ**: REQ-016, REQ-017, REQ-018, REQ-019

**Table Columns (1):**
| # | Header | Data Field | Sortable | Alignment |
|---|--------|-----------|----------|-----------|
| 1 | Payment Method | `name` | Yes | Left |

**Page Title**: "Payment Methods"
**Add Button**: "+ Add Payment Method"

**Add Dialog:**
| Field | Label | Type | Validation | Error Message |
|-------|-------|------|------------|---------------|
| name | "Payment Method" | Text input | Required | "Payment method name is required" |

---

## P-50: Payment List Page

**Route**: `/forms/payments`
**Replaces**: S-50a Payment Table
**REQ**: REQ-020, REQ-021, REQ-022, REQ-023

**Table Columns (3):**
| # | Header | Data Field | Sortable | Alignment |
|---|--------|-----------|----------|-----------|
| 1 | Payment Method | `paymentMethod.name` | Yes | Left |
| 2 | Value | `value` | Yes | Right |
| 3 | Date of Payment | `dateOfPayment` (format: dd-MM-yyyy) | Yes | Left |

**Page Title**: "Payments"
**Add Button**: "+ Add Payment"

**Add Dialog:**
| Field | Label | Type | Validation | Error Message |
|-------|-------|------|------------|---------------|
| paymentMethod | "Payment Method" | Dropdown (entity) | Required | "Payment method is required" |
| value | "Value" | Number input | Required, > 0 | "Value must be greater than 0" |
| dateOfPayment | "Date of Payment" | Date picker | Required | "Date of payment is required" |

**Dropdown data source:** `GET /api/payment-methods` → display as `"{name}"`

---

## P-60: Reservation List Page

**Route**: `/forms/reservations`
**Replaces**: S-60a Reservation Table
**REQ**: REQ-024, REQ-025, REQ-026, REQ-027, REQ-028

**Table Columns (7):**
| # | Header | Data Field | Sortable | Alignment |
|---|--------|-----------|----------|-----------|
| 1 | Reservation Status | `reservationStatus.status` | Yes | Left |
| 2 | Payment | `payment.paymentMethod.name` | No | Left |
| 3 | Client | `client` (display: `"{name} {surname}"`) | Yes | Left |
| 4 | From Date | `fromDate` (format: dd-MM-yyyy) | Yes | Left |
| 5 | To Date | `toDate` (format: dd-MM-yyyy) | Yes | Left |
| 6 | Reservation Date | `reservationDate` (format: dd-MM-yyyy) | Yes | Left |
| 7 | Amount | `amount` | Yes | Right |

**Page Title**: "Reservations"
**Add Button**: "+ Add Reservation"

**Add Dialog:**
| Field | Label | Type | Validation | Error Message |
|-------|-------|------|------------|---------------|
| reservationStatus | "Reservation Status" | Dropdown (entity) | Required | "Reservation status is required" |
| payment | "Payment" | Dropdown (entity) | Required | "Payment is required" |
| client | "Client" | Dropdown (entity) | Required | "Client is required" |
| fromDate | "From Date" | Date picker | Required | "From date is required" |
| toDate | "To Date" | Date picker | Required, must be after fromDate | "To date must be after from date" |
| amount | "Amount" | Number input | Required, > 0 | "Amount must be greater than 0" |

**Dropdown data sources:**
- Reservation Status: `GET /api/reservation-statuses` → display `"{status}"`
- Payment: `GET /api/payments` → display `"{paymentMethod.name}"`
- Client: `GET /api/clients` → display `"{name} {surname}"`

**Special behavior:** `reservationDate` is NOT shown in the form — it is auto-set to the current date by the backend on creation (REQ-026).

---

## P-70: Room Status List Page

**Route**: `/forms/room-statuses`
**Replaces**: S-70a Room Status Table
**REQ**: REQ-029, REQ-030, REQ-031, REQ-032

**Table Columns (2):**
| # | Header | Data Field | Sortable | Alignment |
|---|--------|-----------|----------|-----------|
| 1 | Room Status | `status` | Yes | Left |
| 2 | Description | `statusDescription` | Yes | Left |

**Page Title**: "Room Statuses"
**Add Button**: "+ Add Room Status"

**Add Dialog:**
| Field | Label | Type | Validation | Error Message |
|-------|-------|------|------------|---------------|
| status | "Room Status" | Text input | Required | "Room status is required" |
| statusDescription | "Description" | Text input | Required | "Description is required" |

---

## P-80: Room Type List Page

**Route**: `/forms/room-types`
**Replaces**: S-80a Room Type Table
**REQ**: REQ-033, REQ-034, REQ-035, REQ-036

**Table Columns (2):**
| # | Header | Data Field | Sortable | Alignment |
|---|--------|-----------|----------|-----------|
| 1 | Room Type | `description` | Yes | Left |
| 2 | Multiplier | `multiplier` | Yes | Right |

**Page Title**: "Room Types"
**Add Button**: "+ Add Room Type"

**Add Dialog:**
| Field | Label | Type | Validation | Error Message |
|-------|-------|------|------------|---------------|
| description | "Room Type Description" | Text input | Required | "Description is required" |
| multiplier | "Multiplier" | Number input (min: 1, max: 10, step: 1) | Required, 1–10 | "Multiplier must be between 1 and 10" |

---

## P-90: Room List Page

**Route**: `/forms/rooms`
**Replaces**: S-90a Room Table
**REQ**: REQ-037, REQ-038, REQ-039, REQ-040

**Table Columns (3):**
| # | Header | Data Field | Sortable | Alignment |
|---|--------|-----------|----------|-----------|
| 1 | Room Status | `roomStatus` (display: `"{status} {statusDescription}"`) | Yes | Left |
| 2 | Number of People | `numberOfPeople` | Yes | Right |
| 3 | Description | `description` | Yes | Left |

**Page Title**: "Rooms"
**Add Button**: "+ Add Room"

**Add Dialog:**
| Field | Label | Type | Validation | Error Message |
|-------|-------|------|------------|---------------|
| roomStatus | "Room Status" | Dropdown (entity) | Required | "Room status is required" |
| numberOfPeople | "Number of People" | Number input (min: 1, max: 5, step: 1) | Required, 1–5 | "Number of people must be between 1 and 5" |
| description | "Description" | Text input | Required | "Description is required" |

**Dropdown data source:** `GET /api/room-statuses` → display `"{status} {statusDescription}"`

---

## P-100: Rate List Page

**Route**: `/forms/rates`
**Replaces**: S-100a Rate Table
**REQ**: REQ-041, REQ-042, REQ-043, REQ-044

**Table Columns (3):**
| # | Header | Data Field | Sortable | Alignment |
|---|--------|-----------|----------|-----------|
| 1 | Room | `room.description` | Yes | Left |
| 2 | Room Type | `roomType.description` | Yes | Left |
| 3 | Basic Rate | `defaultRate` | Yes | Right |

**Page Title**: "Rates"
**Add Button**: "+ Add Rate"

**Add Dialog:**
| Field | Label | Type | Validation | Error Message |
|-------|-------|------|------------|---------------|
| room | "Room" | Dropdown (entity) | Required | "Room is required" |
| roomType | "Room Type" | Dropdown (entity) | Required | "Room type is required" |
| defaultRate | "Basic Rate" | Number input | Required, > 0 | "Basic rate must be greater than 0" |

**Dropdown data sources:**
- Room: `GET /api/rooms` → display `"{description}"`
- Room Type: `GET /api/room-types` → display `"{description}"`

---

## P-110: Room × Reservation List Page

**Route**: `/forms/room-reservations`
**Replaces**: S-110a Room × Reservation Table
**REQ**: REQ-045, REQ-046, REQ-047, REQ-048

**Table Columns (3)** — CORRECTED from legacy (fixes column header bug):
| # | Header | Data Field | Sortable | Alignment |
|---|--------|-----------|----------|-----------|
| 1 | Reservation | `reservation` (display: client's `"{name} {surname}"`) | No | Left |
| 2 | Room | `room.description` | No | Left |
| 3 | Room Price | `roomPrice` | Yes | Right |

**Page Title**: "Room Reservations"
**Add Button**: "+ Add Room Reservation"

**Add Dialog:**
| Field | Label | Type | Validation | Error Message |
|-------|-------|------|------------|---------------|
| reservation | "Reservation" | Dropdown (entity) | Required | "Reservation is required" |
| room | "Room" | Dropdown (entity) | Required | "Room is required" |
| roomPrice | "Room Price" | Number input | Required, > 0 | "Room price must be greater than 0" |

**Dropdown data sources:**
- Reservation: `GET /api/reservations` → display client's `"{name} {surname}"`
- Room: `GET /api/rooms` → display `"{description}"`

---

## P-R1: Payment Methods Report Page

**Route**: `/reports/payment-methods`
**Replaces**: S-R1
**REQ**: REQ-050

**Table Columns (2):**
| # | Header | Data Field | Sortable | Alignment |
|---|--------|-----------|----------|-----------|
| 1 | Payment Method | `name` | Yes | Left |
| 2 | Payment Count | `count` | Yes | Right |

**Page Title**: "Payment Methods Report"
**No actions** — read-only table, no Add/Remove buttons.
**Data source**: `GET /api/reports/payment-method-counts`

---

## P-R2: Room Statuses Report Page

**Route**: `/reports/room-statuses`
**Replaces**: S-R2
**REQ**: REQ-051

**Table Columns (2):**
| # | Header | Data Field | Sortable | Alignment |
|---|--------|-----------|----------|-----------|
| 1 | Room Status | `status` | Yes | Left |
| 2 | Number of Rooms | `count` | Yes | Right |

**Page Title**: "Room Statuses Report"
**No actions** — read-only.
**Data source**: `GET /api/reports/room-status-counts`

---

## P-R3: Client Reservations Report Page

**Route**: `/reports/client-reservations`
**Replaces**: S-R3
**REQ**: REQ-049

**Table Columns (3):**
| # | Header | Data Field | Sortable | Alignment |
|---|--------|-----------|----------|-----------|
| 1 | Name | `name` | Yes | Left |
| 2 | Email | `email` | Yes | Left |
| 3 | Number of Reservations | `count` | Yes | Right |

**Page Title**: "Client Reservations Report"
**No actions** — read-only.
**Data source**: `GET /api/reports/client-reservation-counts`
**Filter**: Only clients with ≥ 3 reservations are shown (server-side filter per legacy behavior).
