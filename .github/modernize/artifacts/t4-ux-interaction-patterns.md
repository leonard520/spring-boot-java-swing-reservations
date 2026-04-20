# UI Interaction Patterns & Angular Migration Guidance

## 1. Reusable UI Patterns Catalog

### P-01: Table-with-Actions Pattern (primary pattern)

Used by ALL 11 CRUD screens. This is the dominant interaction pattern.

**Structure:**
```
┌─────────────────────────────────────┐
│ Title Bar                           │
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │        Data Table               │ │
│ │  (single-selection, scrollable) │ │
│ │                                 │ │
│ └─────────────────────────────────┘ │
├─────────────────────────────────────┤
│  [ Add ]  [ Remove ]               │
└─────────────────────────────────────┘
```

**Behaviors:**
- Table loads ALL data on open (no pagination, no lazy loading)
- Single row selection only (`SINGLE_SELECTION` mode)
- Scrollable via JScrollPane
- Add button opens modal dialog (P-02)
- Remove button deletes selected row; shows error if no selection
- Table refreshes in-memory after add/remove (no full reload)

**Angular equivalent:** A list/table component with:
- Angular Material `mat-table` or PrimeNG `p-table`
- Row click/select highlighting
- Action toolbar below the table
- Data loaded via HTTP service on component init

### P-02: Modal Form Dialog Pattern

Used by ALL 11 CRUD screens as the "Add" action target.

**Structure:**
```
┌──────────────────────────────────┐
│ Dialog Title ("Adding <entity>") │
├──────────────────────────────────┤
│                                  │
│  Label 1:  [ Input Field 1    ] │
│  Label 2:  [ Input Field 2    ] │
│  Label 3:  [ Dropdown ▼       ] │
│  ...                             │
│                                  │
├──────────────────────────────────┤
│       [ Add ]   [ Cancel ]      │
└──────────────────────────────────┘
```

**Behaviors:**
- Always modal (blocks parent window)
- Form arranged as 2-column grid: labels left, inputs right
- Vertical spacing: 20px between rows
- "Add" validates → saves → closes dialog → updates parent table
- "Cancel" closes dialog and clears form
- Validation errors shown as information dialog popup
- No inline field-level validation indicators

**Angular equivalent:** Angular Material `mat-dialog` or inline slide-out panel with:
- Reactive form with `FormGroup` + `Validators`
- Inline validation messages (improvement over legacy popup alerts)
- Submit button calls HTTP POST, then emits event to refresh parent table

### P-03: Navigation Button Grid Pattern

Used by Main Menu (S-01), Forms Menu (S-02), Reports Menu (S-03).

**Structure:**
- Buttons arranged in a uniform grid
- Each button opens a child window
- No active/selected state
- No breadcrumbs or back navigation

**Angular equivalent:** Angular Router with:
- Sidebar navigation (permanent) replacing button grids
- Route-based navigation: `/forms/clients`, `/forms/reservations`, etc.
- Active route highlighting in nav menu

### P-04: Entity Reference Dropdown Pattern

Used in forms that reference other entities (Client→Address, Payment→PaymentMethod, etc.)

**Behaviors:**
- Dropdown populated on form open by calling service.findAll()
- Displays entity's `toString()` representation
- Single selection only
- No search/filter capability
- No option to create referenced entity inline

**Angular equivalent:** `mat-select` or `mat-autocomplete` with:
- Options loaded from API on dialog open
- Display using a pipe or display function matching legacy toString()
- Consider adding search/filter for large datasets (improvement)

### P-05: Date Input Pattern

Used in: Payment form (1 date), Reservation form (2 dates)

**Behaviors:**
- Uses `JDateChooser` from `com.toedter.calendar` library
- Calendar popup for date selection
- Dates formatted as "dd-MM-yyyy" in table display
- No time component — date only

**Angular equivalent:** Angular Material `mat-datepicker` or native `<input type="date">`:
- Format consistency: use Angular `DatePipe` with 'dd-MM-yyyy' format
- Date range validation for reservation fromDate < toDate

### P-06: Numeric Spinner Pattern

Used in: Room form (numberOfPeople: 1–5), Room Type form (multiplier: 1–10)

**Behaviors:**
- `JSpinner` with `SpinnerNumberModel`
- Defined min, max, and step values
- Up/down arrows to increment/decrement

**Angular equivalent:** `<input type="number" min="1" max="5">` with:
- Angular Validators.min/max
- Or Angular Material number input with stepper

### P-07: Notification Pattern

Two notification types exist:

| Type | Swing Implementation | Trigger |
|------|---------------------|---------|
| Validation Alert | `JOptionPane.showMessageDialog` (INFORMATION) | Failed form validation |
| Delete Error | `JOptionPane.showMessageDialog` (ERROR) | Foreign key constraint on delete |
| No Selection | `JOptionPane.showMessageDialog` (ERROR) | Remove clicked with no row selected |

**Angular equivalent:**
- Validation: inline form errors (mat-error) — better UX than popup alerts
- Delete error: snackbar (`MatSnackBar`) or toast notification
- No selection: disable Remove button when no row is selected (prevent the error state)

---

## 2. Component Catalog

### Input Components Used

| Swing Component | Count | Usage | Angular Equivalent |
|----------------|-------|-------|--------------------|
| `JTextField` (20 cols) | ~25 | Text input for names, descriptions, IDs, numeric values | `<input matInput>` or `<mat-form-field>` |
| `JComboBox<Entity>` | ~10 | Entity reference dropdowns | `<mat-select>` with options from API |
| `JDateChooser` | 3 | Date selection | `<mat-datepicker>` |
| `JSpinner` (number) | 2 | Constrained numeric input | `<input type="number">` with min/max |
| `JTable` | 14 | Data display (11 CRUD + 3 reports) | `<mat-table>` or `<p-table>` |
| `JButton` | ~40 | Actions and navigation | `<button mat-raised-button>` |

### Shared Base Classes (Architecture Reference)

| Base Class | Purpose | Angular Analog |
|-----------|---------|----------------|
| `AbstractFrameController` | Controller lifecycle + action binding | Angular component + service injection |
| `DefaultTableModel<T>` | Typed table model with CRUD ops | TypeScript interface + `MatTableDataSource<T>` |
| `DefaultAbstractComboBoxModel<T>` | Typed dropdown model | TypeScript `Observable<T[]>` for select options |

---

## 3. Navigation Flow (Complete)

```
Main Menu
├── Forms Menu
│   ├── Addresses       → Table [5 cols] → Add Modal [5 fields]
│   ├── Clients         → Table [6 cols] → Add Modal [5 text + 1 dropdown]
│   ├── Reservation Statuses → Table [1 col] → Add Modal [1 field]
│   ├── Payment Methods → Table [1 col] → Add Modal [1 field]
│   ├── Payments        → Table [3 cols] → Add Modal [1 dropdown + 1 text + 1 date]
│   ├── Reservations    → Table [7 cols] → Add Modal [3 dropdowns + 2 dates + 1 text]
│   ├── Room Statuses   → Table [2 cols] → Add Modal [2 fields]
│   ├── Room Types      → Table [2 cols] → Add Modal [1 text + 1 spinner]
│   ├── Rooms           → Table [3 cols] → Add Modal [1 dropdown + 1 spinner + 1 text]
│   ├── Rates           → Table [3 cols] → Add Modal [2 dropdowns + 1 text]
│   └── Rooms Reservations → Table [3 cols] → Add Modal [2 dropdowns + 1 text]
│
└── Reports Menu
    ├── Payment Methods Report    → Table [2 cols, read-only]
    ├── Room Statuses Report      → Table [2 cols, read-only]
    └── Client Reservations Report → Table [3 cols, read-only]
```

---

## 4. Angular Routing Recommendation

Based on the navigation hierarchy, the Angular app should use a flat sidebar nav with grouped sections:

```
/                               → Dashboard (replace main menu)
/forms/addresses                → Address list + add dialog
/forms/clients                  → Client list + add dialog
/forms/reservation-statuses     → Reservation status list + add dialog
/forms/payment-methods          → Payment method list + add dialog
/forms/payments                 → Payment list + add dialog
/forms/reservations             → Reservation list + add dialog
/forms/room-statuses            → Room status list + add dialog
/forms/room-types               → Room type list + add dialog
/forms/rooms                    → Room list + add dialog
/forms/rates                    → Rate list + add dialog
/forms/room-reservations        → Room×Reservation list + add dialog
/reports/payment-methods        → Payment method count report
/reports/room-statuses          → Room status count report
/reports/client-reservations    → Client reservation count report
```

---

## 5. Known UX Issues in Legacy (to fix in Angular)

| # | Issue | Legacy Behavior | Angular Recommendation |
|---|-------|----------------|----------------------|
| 1 | No pagination | All records loaded at once | Add server-side pagination (page/size params) |
| 2 | No search/filter | User must scan entire table | Add column filters or search bar |
| 3 | No edit capability | Only Add and Remove — no inline edit | Add Edit action (click row or edit button) |
| 4 | Popup validation | Errors shown as modal alert dialog | Use inline field-level validation (mat-error) |
| 5 | No confirmation on delete | Remove immediately deletes | Add confirmation dialog before delete |
| 6 | No loading indicators | Synchronous data fetch blocks UI | Add loading spinners during API calls |
| 7 | Multi-window model | Each screen is a separate JFrame | Single-page app with router — no multi-window |
| 8 | No responsive layout | Fixed pixel dimensions | Use responsive Angular Material grid/flexbox |
| 9 | S-30 title bug | "Adding address" shown for reservation status modal | Fix to "Adding reservation status" |
| 10 | S-110 column mismatch | Table headers say "Room"/"Room Type" but show Reservation/Room | Correct column headers to match actual data |
| 11 | No keyboard shortcuts | No mnemonics defined on any button | Add keyboard shortcuts for common actions |
| 12 | Date format hardcoded | "dd-MM-yyyy" only | Use Angular i18n DatePipe, configurable locale |

---

## 6. Accessibility Requirements for Angular

The legacy Swing app has minimal accessibility. The Angular rewrite MUST address:

| Requirement | Specification |
|------------|---------------|
| Keyboard navigation | All interactive elements reachable via Tab; Enter/Space activates buttons; Escape closes dialogs |
| Focus management | On dialog open, focus moves to first form field; on dialog close, focus returns to trigger button |
| Screen reader support | Table columns have proper `<th>` headers; form fields have associated `<label>` elements via `for`/`id` |
| Color contrast | WCAG 2.1 AA minimum (4.5:1 for text, 3:1 for large text) |
| Error announcement | Validation errors announced to screen readers via `aria-live` regions |
| Responsive layout | Usable on viewport widths from 320px to 1920px |

---

## 7. Dropdown Display Values (toString mapping)

These define what users see in dropdowns — must be preserved in Angular:

| Entity | toString() Output | Used In Dropdown Of |
|--------|-------------------|---------------------|
| AddressEntity | `"street houseNumber/flatNumber city postalCode"` | Client form |
| ClientEntity | `"name surname"` | Reservation form |
| PaymentMethodEntity | `"name"` | Payment form |
| PaymentEntity | `"paymentMethod"` (→ method name) | Reservation form |
| ReservationStatusEntity | `"status"` | Reservation form |
| RoomStatusEntity | `"status statusDescription"` | Room form |
| RoomTypeEntity | `"description"` | Rate form |
| RoomEntity | `"description"` | Rate form, Room×Reservation form |
| ReservationEntity | client.toString() → `"name surname"` | Room×Reservation form |
