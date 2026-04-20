## [t4] Catalog existing UI patterns and screens
- Discovered the app follows a strict 3-tier navigation: Main Menu → Form/Report menus → CRUD screens
- All 11 CRUD screens follow identical Table+Modal pattern (JFrame with JTable + JDialog for Add)
- Found two bugs in legacy UI: S-30 modal title says "Adding address" instead of reservation status; S-110 table column headers don't match displayed data
- JComboBox displays rely on entity toString() — critical to preserve in Angular dropdowns
- No pagination, search, edit, or delete confirmation in legacy — Angular should add these as UX improvements
- RoomXReservationEntity uses composite primary key (EmbeddedId) which will need special API handling
- Conventions consumed: (none)
- Convention touches: created=[], patched=[]

## [t6] Create web UI specifications for Angular rewrite
- Built 4 deliverables: page specs (15 views), component library (8 components), interaction design (flows + validation + error handling + keyboard shortcuts), accessibility (WCAG 2.1 AA)
- Key design decision: sidebar navigation replaces legacy 3-tier button-grid model — persistent access to all pages
- Carried forward all 12 UX improvements from t4 analysis (pagination, search/filter, inline validation, delete confirmation, loading states, responsive layout, bug fixes)
- Mapped every page to REQ IDs from t3-pm-spec.md for full traceability (REQ-001 through REQ-056)
- Dialog layout changed from legacy 2-column label-field grid to single-column stacked (labels above inputs) — better for mobile/responsive
- Dropdown display formats preserved exactly from legacy toString() implementations — critical for user recognition
- Report pages use same Data Table component but in read-only variant (no actions column, no pagination needed for small datasets)
- Specified responsive breakpoints: mobile (<768px), tablet (768-1199px), desktop (≥1200px) with column priority system for table hide/show
- Conventions consumed: (none — no ux conventions existed)
- Convention touches: created=[], patched=[]
