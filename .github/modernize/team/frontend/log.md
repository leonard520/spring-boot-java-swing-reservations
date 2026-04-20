## [t10] Angular scaffold: project init, Material, app shell, shared components, all features, proxy config

- Used existing Angular 17 CLI scaffold (was already partially created from prior attempt)
- `ng add @angular/material@17` — schematic failed with `typography="true"` (string vs boolean); fix: use `--typography` flag without value
- data-table component import path bug: `../../shared/models/` should be `../../models/` (relative to shared/components/data-table/)
- All 11 CRUD domains follow consistent 4-file pattern: model, service, list component, form-dialog component
- Reports use DataTableComponent with `showActions=false`, `showPagination=false`
- The `format` callback on ColumnDef was useful for nested object display (e.g., client address, room status composite)
- `resolveNestedValue` in data-table handles dot-notation paths (e.g., `paymentMethod.name`) for mat-table sorting
- Build budget warning (688 KB > 500 KB) is expected with Angular Material — can be raised or ignored
- Conventions consumed: (none — no frontend conventions existed yet)
- Convention touches: created=[], patched=[]
