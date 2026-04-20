# Reusable Component Library Specification

> These are UX specifications, not code. Frontend implements these using Angular Material or PrimeNG components as decided by the architect.

---

## C-01: Data Table Component

**Used by**: All 11 CRUD pages + 3 report pages (14 instances)
**Purpose**: Display tabular data with sorting, optional pagination, and row actions.

### Visual Specification

```
┌──────────────────────────────────────────────────────┐
│  Column A ▲  │  Column B    │  Column C    │  Actions│
├──────────────┼──────────────┼──────────────┼─────────┤
│  Value 1     │  Value 2     │  Value 3     │  🗑     │
│  Value 4     │  Value 5     │  Value 6     │  🗑     │
│  (hover row) │              │              │  🗑     │
│  ...         │              │              │         │
├──────────────────────────────────────────────────────┤
│  Showing 1–20 of N        [ < ]  1  2  3  [ > ]    │
└──────────────────────────────────────────────────────┘
```

### Behaviors

| Behavior | Specification |
|----------|---------------|
| Data loading | Show skeleton rows (3–5 placeholder rows) while API call is in flight |
| Empty state | Show centered message: "No {entity name} found." with muted styling |
| Error state | Show centered error message with "Retry" button |
| Sorting | Click column header to cycle: unsorted → ascending → descending. Show arrow indicator. Default: no sort applied |
| Pagination | 20 rows per page. Show page numbers + prev/next. Show "Showing X–Y of Z" text. If ≤20 rows, hide pagination controls |
| Row hover | Highlight row background. Show delete icon in Actions column |
| Row selection | Single-click selects row (highlighted border). Used for delete context |
| Delete action | Trash icon per row → opens Confirmation Dialog (C-07). On confirm → API DELETE → refresh table → success snackbar |
| Column widths | Auto-distribute. Numeric columns: right-aligned. Text columns: left-aligned |
| Responsive | On mobile (<768px), hide lower-priority columns (defined per page spec). Show essential 2–3 columns |

### Report Table Variant

Report pages use the same Data Table but:
- No Actions column (no delete icon)
- No pagination (reports have small datasets)
- Read-only: no hover effects, no selection

---

## C-02: Entity Form Dialog Component

**Used by**: All 11 CRUD pages (11 instances with different field configurations)
**Purpose**: Modal dialog for creating new entities.

### Visual Specification

```
┌──────────────────────────────────────┐
│  ✕                                   │
│  Dialog Title: "Add {Entity Name}"   │
├──────────────────────────────────────┤
│                                      │
│  Label 1                             │
│  ┌──────────────────────────────┐    │
│  │ Text input                   │    │
│  └──────────────────────────────┘    │
│  ⚠ Validation error message         │
│                                      │
│  Label 2                             │
│  ┌──────────────────────────────┐    │
│  │ Dropdown          ▼         │    │
│  └──────────────────────────────┘    │
│                                      │
│  ...more fields...                   │
│                                      │
├──────────────────────────────────────┤
│              [ Cancel ]  [ Save ]    │
└──────────────────────────────────────┘
```

### Layout Rules

| Rule | Specification |
|------|---------------|
| Field layout | Single column, stacked vertically. Label above input (not beside — better for mobile) |
| Field spacing | 16px between field groups (label + input + error). 8px between label and input |
| Dialog width | 480px on desktop, full-width minus 32px margin on mobile |
| Dialog max-height | 80vh with scrollable body if fields overflow |
| Buttons | Right-aligned in footer bar. "Save" = primary (filled), "Cancel" = secondary (outlined) |
| Close | "✕" icon in top-right corner, same as Cancel |

### Behaviors

| Behavior | Specification |
|----------|---------------|
| Open | Focus moves to first input field. Backdrop overlay dims background |
| Validation | On blur: validate individual field, show inline error if invalid. On submit: validate all fields, show all errors |
| Submit | "Save" button → validate all → if valid, POST to API → on success: close dialog, refresh table, show snackbar. On API error: show error snackbar, keep dialog open |
| Cancel | Close dialog, discard form data. No confirmation needed (form is short) |
| Escape key | Same as Cancel |
| Loading | During API call: disable "Save" button, show spinner inside button text area |
| Dropdown loading | While reference data loads: show "Loading..." placeholder. If load fails: show "Failed to load options — Retry" |

### Validation Display

- Error text appears below the field in red (#F44336 or mat-error color)
- Invalid field has red border
- Error text is associated with field via `aria-describedby` for screen readers
- Errors clear when user modifies the field value

---

## C-03: Navigation Shell Component

**Used by**: Application root (1 instance, wraps all pages)
**Purpose**: Persistent sidebar navigation + header bar.

### Sidebar Structure

```
Forms
  ├─ Addresses
  ├─ Clients
  ├─ Reservation Statuses
  ├─ Payment Methods
  ├─ Payments
  ├─ Reservations
  ├─ Room Statuses
  ├─ Room Types
  ├─ Rooms
  ├─ Rates
  └─ Room Reservations
Reports
  ├─ Payment Methods
  ├─ Room Statuses
  └─ Client Reservations
```

### Behaviors

| Behavior | Specification |
|----------|---------------|
| Active state | Current route's nav item has highlighted background + bold text + left border accent |
| Section headers | "Forms" and "Reports" are non-clickable group headers, uppercase, smaller font, muted color |
| Collapse | Desktop: toggle button in header collapses sidebar to icon-only mode (56px). Icons: list icon for each nav item |
| Mobile | Sidebar hidden by default. Hamburger icon in header opens sidebar as overlay with backdrop |
| Keyboard | Tab cycles through nav items. Enter navigates. Arrow keys move between items within a section |

---

## C-04: Entity Dropdown Component

**Used by**: Add dialogs that reference other entities (Client→Address, Payment→PaymentMethod, etc.)
**Purpose**: Dropdown/select for choosing a related entity.

### Behaviors

| Behavior | Specification |
|----------|---------------|
| Data loading | On dialog open, fetch options from API. Show "Loading..." while fetching |
| Display format | Each entity type has a defined display string (per t4-ux-data-model-ui-map.md toString mapping) |
| Selection | Single selection only. Click to open option list, click option to select |
| Search/filter | For dropdowns with > 10 options: enable type-ahead filtering within the dropdown. For ≤ 10 options: simple list |
| Empty options | If API returns empty list: show "No {entity} available. Create one first." |
| Error | If API fails: show "Failed to load options" with retry link |
| Placeholder | Before selection: "Select {entity name}..." |
| Keyboard | Type-ahead filters options. Arrow keys navigate. Enter selects. Escape closes |

### Display Format Reference

| Entity | Display Format | Used In |
|--------|---------------|---------|
| Address | `"{street} {houseNumber}/{flatNumber} {city} {postalCode}"` | Client dialog |
| Client | `"{name} {surname}"` | Reservation dialog |
| PaymentMethod | `"{name}"` | Payment dialog |
| Payment | `"{paymentMethod.name}"` | Reservation dialog |
| ReservationStatus | `"{status}"` | Reservation dialog |
| RoomStatus | `"{status} {statusDescription}"` | Room dialog |
| RoomType | `"{description}"` | Rate dialog |
| Room | `"{description}"` | Rate dialog, Room×Reservation dialog |
| Reservation | client's `"{name} {surname}"` | Room×Reservation dialog |

---

## C-05: Date Picker Component

**Used by**: Payment dialog (1 field), Reservation dialog (2 fields)
**Purpose**: Select a calendar date.

### Behaviors

| Behavior | Specification |
|----------|---------------|
| Display format | dd-MM-yyyy (matches legacy format, locale-configurable via Angular DatePipe) |
| Calendar popup | Click input or calendar icon to open month-view calendar |
| Manual entry | User can type date directly in dd-MM-yyyy format |
| Range validation | In Reservation dialog: `toDate` field validates that it is after `fromDate`. If `fromDate` changes to a later date, clear `toDate` if now invalid |
| Keyboard | Arrow keys navigate calendar. Enter selects. Escape closes |
| Today highlight | Current date highlighted in calendar popup |

---

## C-06: Number Input Component

**Used by**: Room Type dialog (multiplier 1–10), Room dialog (numberOfPeople 1–5), Payment/Reservation/Rate/RoomReservation dialogs (numeric values)

### Two Variants

**Bounded integer input** (Room Type multiplier, Room numberOfPeople):
| Behavior | Specification |
|----------|---------------|
| Stepper buttons | Up/down arrows to increment/decrement by 1 |
| Min/Max | Enforced — cannot go below min or above max |
| Manual entry | User can type a number directly; validated on blur |

**Unbounded positive number input** (Value, Amount, Rate, Price):
| Behavior | Specification |
|----------|---------------|
| No stepper | Simple numeric input field |
| Validation | Must be > 0, integer only (matches legacy Long/Integer types) |
| Formatting | No thousand separators in input; display in table may add formatting |

---

## C-07: Confirmation Dialog Component

**Used by**: All 11 CRUD pages (delete confirmation)
**Purpose**: Confirm destructive actions before execution.

### Visual Specification

```
┌──────────────────────────────────┐
│  Confirm Delete                  │
├──────────────────────────────────┤
│                                  │
│  Are you sure you want to delete │
│  this {entity name}?             │
│                                  │
│  This action cannot be undone.   │
│                                  │
├──────────────────────────────────┤
│          [ Cancel ]  [ Delete ]  │
└──────────────────────────────────┘
```

### Behaviors

| Behavior | Specification |
|----------|---------------|
| Open | Focus moves to "Cancel" button (safe default) |
| Delete button | Red/destructive styling. On click → execute DELETE API call → on success: close dialog, refresh table, snackbar "Deleted". On 409 Conflict: show error snackbar "Cannot delete — record is referenced by other data" |
| Cancel | Close dialog, no action |
| Escape | Same as Cancel |
| Keyboard | Tab between Cancel and Delete. Enter activates focused button |

**Error handling for foreign key constraints:** When the API returns 409 (Conflict) because the entity is referenced by another entity, show snackbar: "Cannot delete this {entity name}. It is referenced by other records. Remove the references first."

---

## C-08: Notification System (Snackbar/Toast)

**Used by**: All pages (success, error, info notifications)
**Purpose**: Transient feedback messages.

### Types

| Type | Color | Icon | Duration | Example |
|------|-------|------|----------|---------|
| Success | Green | ✓ | 3 seconds, auto-dismiss | "Address created successfully" |
| Error | Red | ✕ | Persistent until dismissed | "Cannot delete — record is referenced" |
| Info | Blue | ℹ | 5 seconds, auto-dismiss | "Loading data..." |

### Behaviors

| Behavior | Specification |
|----------|---------------|
| Position | Bottom-center of viewport, above any fixed footer |
| Stacking | Multiple snackbars stack vertically, newest on top |
| Dismiss | Click "✕" or swipe on mobile. Success/info auto-dismiss after timeout |
| Screen reader | Announced via `aria-live="polite"` region |
| Max visible | 3 simultaneous. Older ones dismissed when new ones arrive |
