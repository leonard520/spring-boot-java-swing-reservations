# Interaction Design Specification

---

## 1. Navigation Model

### Route Structure

```
/                                → Dashboard (P-01)
/forms/addresses                 → Address CRUD (P-10)
/forms/clients                   → Client CRUD (P-20)
/forms/reservation-statuses      → Reservation Status CRUD (P-30)
/forms/payment-methods           → Payment Method CRUD (P-40)
/forms/payments                  → Payment CRUD (P-50)
/forms/reservations              → Reservation CRUD (P-60)
/forms/room-statuses             → Room Status CRUD (P-70)
/forms/room-types                → Room Type CRUD (P-80)
/forms/rooms                     → Room CRUD (P-90)
/forms/rates                     → Rate CRUD (P-100)
/forms/room-reservations         → Room×Reservation CRUD (P-110)
/reports/payment-methods         → Payment Methods Report (P-R1)
/reports/room-statuses           → Room Statuses Report (P-R2)
/reports/client-reservations     → Client Reservations Report (P-R3)
```

### Navigation Transitions

| From | To | Trigger | Transition |
|------|----|---------|------------|
| Any page | Any page | Sidebar nav click | Instant route change, no page reload |
| Dashboard | CRUD page | Quick Action button or tile click | Route navigation |
| CRUD page | Add dialog | "+ Add" button click | Dialog overlay (no route change) |
| Add dialog | CRUD page | Save success or Cancel | Dialog closes, parent page state preserved |
| Any page | Dashboard | Click app title in header | Navigate to `/` |

### Browser Navigation

| Action | Behavior |
|--------|----------|
| Back button | Navigate to previous route (standard Angular routing) |
| Forward button | Navigate forward in history |
| Refresh | Reload current page, re-fetch data from API |
| Direct URL | Deep-linkable — any route can be accessed directly via URL |
| 404 | Unknown routes → redirect to Dashboard with info snackbar "Page not found" |

---

## 2. User Flows

### Flow 1: Create Entity (applies to all 11 CRUD screens)

```
1. User navigates to entity list page (via sidebar or dashboard)
2. Page loads → API GET request → skeleton rows shown → data populates table
3. User clicks "+ Add {Entity}" button
4. Dialog opens → focus on first field
   4a. If dialog has dropdowns: reference data loaded from API
   4b. If dropdown load fails: "Failed to load options — Retry" shown
5. User fills form fields
   5a. On blur from each field: inline validation runs
   5b. Invalid fields show red border + error message
6. User clicks "Save"
   6a. All fields validated
   6b. If validation fails: all errors shown, focus moves to first invalid field
   6c. If validation passes: API POST request, "Save" button shows loading spinner
7. On API success:
   7a. Dialog closes
   7b. Table refreshes (re-fetches from API)
   7c. Success snackbar: "{Entity} created successfully"
8. On API error:
   8a. Dialog stays open
   8b. Error snackbar shows API error message
```

### Flow 2: Delete Entity (applies to all 11 CRUD screens)

```
1. User is on entity list page with data in table
2. User hovers over a row → delete icon appears in Actions column
3. User clicks delete icon
4. Confirmation dialog opens: "Are you sure you want to delete this {entity}?"
   4a. Focus on "Cancel" button (safe default)
5a. User clicks "Cancel" → dialog closes, no action
5b. User clicks "Delete" → API DELETE request
6. On API success:
   6a. Confirmation dialog closes
   6b. Row removed from table (or table re-fetches)
   6c. Success snackbar: "{Entity} deleted"
7. On API 409 Conflict (foreign key constraint):
   7a. Confirmation dialog closes
   7b. Error snackbar: "Cannot delete — this {entity} is referenced by other records"
```

### Flow 3: View Report (applies to all 3 reports)

```
1. User navigates to report page (via sidebar or dashboard)
2. Page loads → API GET request → skeleton rows shown
3. Data populates read-only table
4. User can sort columns by clicking headers
5. No add/remove/edit actions available
```

### Flow 4: Full Reservation Workflow (end-to-end)

This flow tests the complete business process and maps to SC-003 (under 5 minutes):

```
1. Create Address:     /forms/addresses → Add → fill 5 fields → Save
2. Create Client:      /forms/clients → Add → fill 5 fields + select address → Save
3. Create Payment:     /forms/payments → Add → select method + value + date → Save
4. Create Reservation: /forms/reservations → Add → select status + payment + client + dates + amount → Save
5. Assign Room:        /forms/room-reservations → Add → select reservation + room + price → Save
```

**Dependency chain:** Address → Client → (Payment, ReservationStatus already exist as seed data) → Reservation → Room×Reservation

---

## 3. Form Lifecycle

### Field Validation Timing

| Event | Action |
|-------|--------|
| Page load / Dialog open | No validation shown (clean state) |
| Field blur (first time) | Validate field, show error if invalid |
| Field input (after first blur) | Re-validate on every keystroke (immediate feedback after initial touch) |
| Submit attempt | Validate ALL fields, show all errors, focus first invalid field |
| Successful field correction | Error clears immediately when field becomes valid |

### Form State Management

| State | "Save" Button | Fields | Visual |
|-------|---------------|--------|--------|
| Pristine (just opened) | Enabled | Empty, no errors | Clean form |
| Filling | Enabled | Some filled, possibly some errors | Inline errors on touched invalid fields |
| Submitting | Disabled + spinner | Disabled (read-only) | Loading state |
| Submit success | — | — | Dialog closes |
| Submit error | Re-enabled | Re-enabled | Error snackbar |

---

## 4. Error Handling

### API Error Classification

| HTTP Status | UI Behavior |
|-------------|-------------|
| 200 OK | Normal operation |
| 201 Created | Entity created → success snackbar |
| 400 Bad Request | Validation error → parse error details → show inline field errors if possible, otherwise error snackbar |
| 404 Not Found | Entity not found → error snackbar "Record not found — it may have been deleted" |
| 409 Conflict | Foreign key constraint → error snackbar "Cannot delete — record is referenced by other data" |
| 500 Internal Server Error | Generic error → error snackbar "An unexpected error occurred. Please try again." |
| Network error | Connection failed → error snackbar "Unable to connect to server. Check your connection." |

### Retry Behavior

| Scenario | Retry Available |
|----------|-----------------|
| Table data load failure | "Retry" button in empty state |
| Dropdown data load failure | "Retry" link next to dropdown |
| Create/Delete failure | User can retry the action (dialog stays open for create, button re-enabled for delete) |
| Network error | All failures are retryable by the user |

---

## 5. Loading States

### Page Load Sequence

```
1. Route activates → page component renders with skeleton table
2. API GET request fires
3. Skeleton rows shown (5 rows of gray animated bars)
4. On success: skeleton replaced with actual data
5. On error: skeleton replaced with error state + retry button
```

### Dialog Load Sequence

```
1. User clicks "+ Add" → dialog opens immediately
2. If dialog has dropdowns:
   2a. Dropdown shows "Loading..." placeholder
   2b. API calls fire in parallel for each dropdown's data source
   2c. On success: dropdown populated with options
   2d. On error: dropdown shows "Failed to load — Retry"
3. If dialog has no dropdowns: form is immediately interactive
```

### Timing Expectations

| Operation | Expected Time | Loading Indicator |
|-----------|--------------|-------------------|
| Table data load | < 500ms | Skeleton rows |
| Dropdown data load | < 300ms | "Loading..." placeholder |
| Create entity | < 1s | Button spinner |
| Delete entity | < 1s | Button spinner in confirmation dialog |
| Report data load | < 1s | Skeleton rows |

If any operation exceeds 3 seconds, show a persistent "Loading..." overlay in addition to the component-level indicator.

---

## 6. Keyboard Shortcuts

### Global Shortcuts

| Shortcut | Action | Context |
|----------|--------|---------|
| `/` | Focus search (future enhancement) | Any page |
| `Esc` | Close open dialog / deselect row | When dialog open or row selected |

### Table Shortcuts

| Shortcut | Action |
|----------|--------|
| `↑` / `↓` | Move row selection up/down |
| `Delete` | Open confirmation dialog for selected row |
| `Tab` | Move focus to next interactive element (standard) |

### Dialog Shortcuts

| Shortcut | Action |
|----------|--------|
| `Tab` | Move between form fields |
| `Shift+Tab` | Move backwards between form fields |
| `Enter` | Submit form (when focus is on a field, not a button) |
| `Esc` | Close dialog (same as Cancel) |

---

## 7. Responsive Behavior Summary

### Breakpoints

| Name | Width | Sidebar | Table | Dialog |
|------|-------|---------|-------|--------|
| Mobile | < 768px | Hidden (hamburger) | 2–3 columns, horizontal scroll for rest | Full-width overlay |
| Tablet | 768–1199px | Collapsed (icons only) | All columns, compact padding | 80% width centered |
| Desktop | ≥ 1200px | Expanded (240px) | All columns, comfortable padding | 480px centered |

### Table Column Priority (for mobile responsive hiding)

Each page spec defines columns by priority. On mobile, show only Priority 1 columns:

| Page | Priority 1 (always shown) | Priority 2 (hidden on mobile) |
|------|--------------------------|-------------------------------|
| Addresses | Street, City | House #, Flat #, Postal Code |
| Clients | Name, Surname | PESEL, Phone, Email, Address |
| Reservations | Client, From Date, Amount | Status, Payment, To Date, Res. Date |
| Rooms | Description, # People | Room Status |
| Payments | Payment Method, Value | Date |
| Rates | Room, Basic Rate | Room Type |
| Room×Res | Reservation, Room Price | Room |
| Reports | All columns shown | — |
| Lookup tables | All columns shown (1–2 cols) | — |
