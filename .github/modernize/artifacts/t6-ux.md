# t6 — Web UI Specifications for Angular Rewrite

## Summary

Complete UI specification for rewriting the Swing desktop application as an Angular SPA. Covers 15 views (1 shell + 1 dashboard + 11 CRUD pages + 3 report pages), a reusable component library of 8 components, interaction design for all user flows, and WCAG 2.1 AA accessibility requirements. Maps every legacy screen (S-01 through S-R3) to a web equivalent with targeted UX improvements.

**Traceability**: Covers REQ-001 through REQ-056 from t3-pm-spec.md. Every page spec references the REQ IDs it satisfies.

## Deliverables

- [t6-ux-page-specs.md](./t6-ux-page-specs.md) — Page-by-page specifications: layout, content, fields, columns, actions, and REQ traceability for all 15 views
- [t6-ux-component-library.md](./t6-ux-component-library.md) — Reusable component specifications: data table, entity form dialog, nav shell, dropdown, date picker, number input, confirmation dialog, notification system
- [t6-ux-interaction-design.md](./t6-ux-interaction-design.md) — Navigation model, user flows, form lifecycle, validation UX, error handling, loading states, keyboard shortcuts
- [t6-ux-accessibility.md](./t6-ux-accessibility.md) — WCAG 2.1 AA compliance requirements, focus management, screen reader support, color contrast, responsive breakpoints

## Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| Sidebar navigation replaces button grids | Single-page app pattern; persistent nav eliminates multi-window model (fixes legacy issue #7) |
| Inline validation replaces popup alerts | Better UX; immediate feedback without modal interruption (fixes legacy issue #4) |
| Confirmation dialog before delete | Prevents accidental data loss (fixes legacy issue #5) |
| Loading spinners during API calls | Provides feedback during async operations (fixes legacy issue #6) |
| Responsive layout (320px–1920px) | Web accessibility requirement; replaces fixed pixel dimensions (fixes legacy issue #8) |
| Correct column headers on S-110 | Fixes legacy display bug where headers showed "Room"/"Room Type" but data showed Reservation/Room |
| Fix S-30 modal title | Legacy shows "Adding address" for reservation status — corrected to "Adding Reservation Status" |

## Legacy Bug Fixes Incorporated

Per t4-ux-interaction-patterns.md issue list:
1. S-30 modal title: "Adding address" → "Adding Reservation Status"
2. S-110 column headers: "Room"/"Room Type" → "Reservation"/"Room"/"Room Price"
