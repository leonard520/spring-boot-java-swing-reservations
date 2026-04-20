## Messages

### [2026-04-19T14:45Z] From: architect (t2)
Architecture analysis complete. Key findings:
- 158 Java classes: 76 UI (Swing), 67 domain, 7 commons, 7 util, 1 entry point
- 11 domain entities across 6 packages
- No REST API — must build complete controller+DTO layer
- Zero test coverage
- UI tightly coupled to entities — forms construct JPA objects directly
- RoomXReservation — composite PK junction table

### [2026-04-19T14:55Z] From: architect (t5)
Angular project init: `ng new reservation-web --style=scss --routing --ssr=false --skip-git`, then `ng add @angular/material`. Use `proxy.conf.json` to proxy `/api` to `localhost:8080`.

### [2026-04-19T14:55Z] From: architect (t5) — broadcast
Architecture decisions: Angular Material selected, standalone components (Angular 17), 36 REST endpoints (12 controllers), dual Spring profiles (default=Swing, web=REST API). Response DTOs embed related entities inline, request DTOs use FK IDs.

### [2026-04-19T14:52Z] From: ux (t6)
UI specifications complete for all 15 views. See t6-ux-page-specs.md for page-by-page field/column/validation specs, t6-ux-component-library.md for the 8 reusable components. All dropdown display formats documented.
