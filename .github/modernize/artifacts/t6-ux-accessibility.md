# Accessibility Specification

> Target: WCAG 2.1 Level AA compliance. The legacy Swing application had no intentional accessibility support. The Angular rewrite MUST address all requirements below.

---

## 1. Keyboard Navigation

### General Requirements

| Requirement | Specification |
|-------------|---------------|
| Tab order | All interactive elements reachable via Tab in logical reading order (top-to-bottom, left-to-right) |
| Focus visible | All focusable elements MUST have a visible focus indicator (2px solid outline, contrasting color) |
| Skip link | "Skip to main content" link as first focusable element on each page, skips sidebar navigation |
| No keyboard traps | User MUST be able to Tab away from any component. Dialogs are the exception (focus trap within dialog until closed) |

### Sidebar Navigation

| Key | Action |
|-----|--------|
| Tab | Moves focus into sidebar (first nav item) |
| ↑ / ↓ | Move between nav items within sidebar |
| Enter / Space | Navigate to selected route |
| Escape | Close mobile sidebar overlay |
| Home | Move to first nav item |
| End | Move to last nav item |

### Data Table

| Key | Action |
|-----|--------|
| Tab | Moves focus to table, then to first row |
| ↑ / ↓ | Move between rows |
| Enter | (No action — rows are not editable) |
| Delete | Open confirmation dialog for focused row |
| Tab (from table) | Move focus to pagination controls |

### Dialog (Form)

| Key | Action |
|-----|--------|
| Tab | Cycle through form fields, then buttons |
| Shift+Tab | Reverse cycle |
| Enter | Submit form when on an input field; activate button when on a button |
| Escape | Close dialog |

---

## 2. Focus Management

### Dialog Open/Close

| Event | Focus Behavior |
|-------|---------------|
| Dialog opens | Focus moves to first input field in the form |
| Dialog closes (save success) | Focus returns to the "+ Add" button that triggered the dialog |
| Dialog closes (cancel) | Focus returns to the "+ Add" button that triggered the dialog |
| Confirmation dialog opens | Focus moves to "Cancel" button (safe default) |
| Confirmation dialog closes | Focus returns to the table (row that was being acted on, or next row if deleted) |
| Snackbar appears | Does NOT steal focus (announced via aria-live) |

### Page Navigation

| Event | Focus Behavior |
|-------|---------------|
| Route change | Focus moves to page title (H1 element) |
| Table data loads | Focus remains on page title; user Tabs into table |
| Error state | Focus moves to retry button |

---

## 3. Screen Reader Support

### Semantic HTML Requirements

| Element | Requirement |
|---------|-------------|
| Page title | `<h1>` at top of each page content area. Used as accessible name for the main content region |
| Table headers | `<th scope="col">` for all column headers |
| Table data | `<td>` elements with `headers` attribute referencing column `<th>` |
| Form labels | Every input has an associated `<label>` with matching `for`/`id`. No placeholder-only labels |
| Error messages | Associated with input via `aria-describedby`. Input has `aria-invalid="true"` when validation fails |
| Buttons | Descriptive text labels. Icon-only buttons (e.g., delete trash icon) MUST have `aria-label="Delete {entity name}"` |
| Dialog | `role="dialog"`, `aria-labelledby` pointing to dialog title, `aria-modal="true"` |
| Navigation | `<nav>` landmark with `aria-label="Main navigation"` |
| Main content | `<main>` landmark with `aria-label="Page content"` |

### ARIA Live Regions

| Region | Purpose | `aria-live` value |
|--------|---------|-------------------|
| Snackbar/toast | Announce success/error messages | `polite` |
| Table loading state | Announce "Loading data..." and "Data loaded, N rows" | `polite` |
| Validation error summary | Announce error count on form submit | `assertive` |

### Announcements

| Event | Screen Reader Announcement |
|-------|---------------------------|
| Page load complete | "{Page Title}" (via focus management) |
| Table data loaded | "Table loaded, {N} rows" |
| Entity created | "{Entity name} created successfully" |
| Entity deleted | "{Entity name} deleted" |
| Validation error on submit | "{N} validation errors. First error: {field}: {message}" |
| Delete confirmation shown | "Confirm delete dialog. Are you sure you want to delete this {entity}?" |
| FK constraint error | "Cannot delete. This record is referenced by other data." |

---

## 4. Color and Contrast

### Minimum Requirements

| Element | Ratio | Standard |
|---------|-------|----------|
| Body text (< 18px) | ≥ 4.5:1 against background | WCAG 2.1 AA |
| Large text (≥ 18px or ≥ 14px bold) | ≥ 3:1 against background | WCAG 2.1 AA |
| UI components (borders, icons, focus indicators) | ≥ 3:1 against adjacent colors | WCAG 2.1 AA |
| Placeholder text | ≥ 4.5:1 against input background | WCAG 2.1 AA |

### Color Usage Rules

| Rule | Specification |
|------|---------------|
| Color not sole indicator | Validation errors: red border + red text + error icon (not just red color). Success: green + checkmark icon |
| Focus indicator | 2px solid outline in a color that contrasts 3:1 against both the element and its background |
| Hover state | Background change + optional underline (not just color change) |
| Active nav item | Background highlight + left border accent + bold text (not just color) |
| Delete button | Red background + "Delete" text label (not just red color) |

---

## 5. Text and Typography

### Minimum Sizes

| Element | Minimum Size | Notes |
|---------|-------------|-------|
| Body text | 16px (1rem) | Base size for all content |
| Table cell text | 14px (0.875rem) | Compact for data density |
| Label text | 14px (0.875rem) | Above form inputs |
| Error text | 12px (0.75rem) | Below form inputs |
| Page title (H1) | 24px (1.5rem) | Top of each page |
| Section header | 18px (1.125rem) | Dashboard sections, sidebar group headers |
| Button text | 14px (0.875rem) | All interactive buttons |

### Content Scaling

- Application MUST be usable when browser zoom is set to 200%
- No horizontal scrolling at 200% zoom on viewport ≥ 1280px (at 100% zoom width)
- Text MUST NOT be clipped or overlapping at 200% zoom

---

## 6. Responsive Design Specifications

### Breakpoint System

| Breakpoint | Name | Sidebar | Content | Touch targets |
|------------|------|---------|---------|---------------|
| 0–767px | Mobile | Hidden behind hamburger | Full width | 44×44px minimum |
| 768–1199px | Tablet | Collapsed (56px, icon only) | Full width minus sidebar | 44×44px minimum |
| ≥ 1200px | Desktop | Expanded (240px) | Full width minus sidebar | 36×36px minimum (mouse) |

### Touch Target Sizes

All interactive elements MUST meet minimum touch target sizes:
- **Mobile/Tablet**: 44×44px (WCAG 2.5.5 Level AAA target, adopted as AA practice)
- **Desktop**: 36×36px minimum (mouse users have more precision)
- Applies to: buttons, nav items, table row action icons, dropdown items, calendar day cells

### Content Reflow

| Width | Behavior |
|-------|----------|
| ≥ 1200px | Full layout: sidebar + wide content, all table columns visible |
| 768–1199px | Sidebar collapsed, content expanded. Tables show all columns with reduced padding |
| < 768px | No sidebar (hamburger menu). Tables show priority 1 columns only (see per-page specs). Dialogs are full-width. Dashboard cards stack vertically |

---

## 7. Motion and Animation

| Element | Animation | Duration | Preference |
|---------|-----------|----------|------------|
| Dialog open | Fade in + slight scale up | 200ms | Reduced: instant show |
| Dialog close | Fade out | 150ms | Reduced: instant hide |
| Snackbar appear | Slide up from bottom | 200ms | Reduced: instant show |
| Snackbar dismiss | Slide down | 150ms | Reduced: instant hide |
| Skeleton loading | Pulse animation on placeholder bars | Continuous | Reduced: static gray bars |
| Row hover | Background color transition | 100ms | — |
| Button loading spinner | Rotation | Continuous | Reduced: static "..." text |

**All animations MUST respect `prefers-reduced-motion: reduce`** — substitute instant show/hide or static alternatives.

---

## 8. Requirement Traceability

| Accessibility Requirement | REQ Coverage |
|--------------------------|-------------|
| All forms have validation error display | REQ-052 |
| Dates in consistent format | REQ-053 |
| Dropdowns loaded from live data | REQ-054 |
| Table refreshes after changes | REQ-055 |
| Web browser accessible | REQ-056 |
| Keyboard navigation (all) | New (improvement over legacy) |
| Screen reader support | New (improvement over legacy) |
| Color contrast AA | New (improvement over legacy) |
| Responsive layout | New (improvement over legacy) |
| Focus management | New (improvement over legacy) |
| Reduced motion support | New (improvement over legacy) |
