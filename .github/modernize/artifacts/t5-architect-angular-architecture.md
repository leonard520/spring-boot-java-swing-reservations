# Angular Architecture Design

## Technology Choices

| Concern | Choice | Rationale |
|---------|--------|-----------|
| Framework | Angular 17 (latest stable) | Constitution mandates Angular 17+ |
| Component style | Standalone components | No NgModules — simpler, modern Angular pattern |
| CSS framework | **Angular Material 17** | Mature data table (`mat-table`), dialog (`mat-dialog`), form fields (`mat-form-field`), date picker (`mat-datepicker`). Closest analogue to Swing's JTable + JDialog pattern |
| Form strategy | Reactive Forms | Programmatic validators mirror existing Java validators; cross-field validation (reservation dates) |
| State management | Component-local + services | No NgRx — app is CRUD-only, no complex shared state |
| HTTP | `HttpClient` with typed responses | Standard Angular; interceptors for error handling |
| Routing | Lazy-loaded feature routes | One route group per domain; code splitting |
| Dialogs | `MatDialog` | Matches Swing modal JDialog pattern for add forms |
| Date handling | Native Angular Material datepicker | ISO-8601 serialization, replaces jcalendar |
| TypeScript | Strict mode (`strict: true`) | Constitution requirement |

## Project Structure

```
reservation-web/                            ← Angular CLI project root
├── angular.json
├── package.json
├── tsconfig.json                           ← strict: true
├── tsconfig.app.json
├── proxy.conf.json                         ← Dev proxy: /api → localhost:8080
├── src/
│   ├── index.html
│   ├── main.ts                             ← bootstrapApplication(AppComponent, ...)
│   ├── styles.scss                         ← Angular Material theme import
│   ├── app/
│   │   ├── app.component.ts                ← Shell: toolbar + router-outlet
│   │   ├── app.component.html
│   │   ├── app.routes.ts                   ← Top-level route config
│   │   ├── core/
│   │   │   ├── services/
│   │   │   │   └── api-error.interceptor.ts   ← HTTP error interceptor
│   │   │   └── models/
│   │   │       └── error-response.model.ts    ← Typed API error
│   │   ├── shared/
│   │   │   ├── components/
│   │   │   │   ├── data-table/
│   │   │   │   │   └── data-table.component.ts    ← Reusable mat-table wrapper
│   │   │   │   ├── confirm-dialog/
│   │   │   │   │   └── confirm-dialog.component.ts ← Generic confirm modal
│   │   │   │   └── validation-errors/
│   │   │   │       └── validation-errors.component.ts ← Field error display
│   │   │   ├── pipes/
│   │   │   │   └── date-format.pipe.ts            ← Consistent date formatting
│   │   │   └── models/
│   │   │       └── column-def.model.ts            ← Table column definition type
│   │   └── features/
│   │       ├── home/
│   │       │   └── home.component.ts              ← Main landing (REQ-001)
│   │       ├── forms/
│   │       │   ├── forms-hub.component.ts         ← Forms hub page (REQ-002)
│   │       │   └── forms.routes.ts
│   │       ├── reports/
│   │       │   ├── reports-hub.component.ts       ← Reports hub page (REQ-003)
│   │       │   ├── reports.routes.ts
│   │       │   ├── client-reservations/
│   │       │   │   └── client-reservations-report.component.ts
│   │       │   ├── payment-methods/
│   │       │   │   └── payment-methods-report.component.ts
│   │       │   └── room-statuses/
│   │       │       └── room-statuses-report.component.ts
│   │       ├── address/
│   │       │   ├── address.routes.ts
│   │       │   ├── address-list.component.ts      ← Table + Add/Remove buttons
│   │       │   ├── address-form-dialog.component.ts  ← MatDialog add form
│   │       │   ├── address.service.ts             ← HTTP client for /api/addresses
│   │       │   └── address.model.ts               ← TS interfaces
│   │       ├── client/
│   │       │   ├── client.routes.ts
│   │       │   ├── client-list.component.ts
│   │       │   ├── client-form-dialog.component.ts
│   │       │   ├── client.service.ts
│   │       │   └── client.model.ts
│   │       ├── reservation/
│   │       │   ├── reservation.routes.ts
│   │       │   ├── reservation-list.component.ts
│   │       │   ├── reservation-form-dialog.component.ts
│   │       │   ├── reservation.service.ts
│   │       │   └── reservation.model.ts
│   │       ├── reservation-status/
│   │       │   ├── reservation-status.routes.ts
│   │       │   ├── reservation-status-list.component.ts
│   │       │   ├── reservation-status-form-dialog.component.ts
│   │       │   ├── reservation-status.service.ts
│   │       │   └── reservation-status.model.ts
│   │       ├── payment/
│   │       │   ├── payment.routes.ts
│   │       │   ├── payment-list.component.ts
│   │       │   ├── payment-form-dialog.component.ts
│   │       │   ├── payment.service.ts
│   │       │   └── payment.model.ts
│   │       ├── payment-method/
│   │       │   ├── payment-method.routes.ts
│   │       │   ├── payment-method-list.component.ts
│   │       │   ├── payment-method-form-dialog.component.ts
│   │       │   ├── payment-method.service.ts
│   │       │   └── payment-method.model.ts
│   │       ├── room/
│   │       │   ├── room.routes.ts
│   │       │   ├── room-list.component.ts
│   │       │   ├── room-form-dialog.component.ts
│   │       │   ├── room.service.ts
│   │       │   └── room.model.ts
│   │       ├── room-status/
│   │       │   ├── room-status.routes.ts
│   │       │   ├── room-status-list.component.ts
│   │       │   ├── room-status-form-dialog.component.ts
│   │       │   ├── room-status.service.ts
│   │       │   └── room-status.model.ts
│   │       ├── room-type/
│   │       │   ├── room-type.routes.ts
│   │       │   ├── room-type-list.component.ts
│   │       │   ├── room-type-form-dialog.component.ts
│   │       │   ├── room-type.service.ts
│   │       │   └── room-type.model.ts
│   │       ├── rate/
│   │       │   ├── rate.routes.ts
│   │       │   ├── rate-list.component.ts
│   │       │   ├── rate-form-dialog.component.ts
│   │       │   ├── rate.service.ts
│   │       │   └── rate.model.ts
│   │       └── room-reservation/
│   │           ├── room-reservation.routes.ts
│   │           ├── room-reservation-list.component.ts
│   │           ├── room-reservation-form-dialog.component.ts
│   │           ├── room-reservation.service.ts
│   │           └── room-reservation.model.ts
│   └── environments/
│       ├── environment.ts
│       └── environment.prod.ts
└── e2e/                                    ← Playwright tests (separate concern)
```

---

## Routing Design

### Top-Level Routes (`app.routes.ts`)

```typescript
export const routes: Routes = [
  { path: '', component: HomeComponent },
  {
    path: 'forms',
    loadChildren: () => import('./features/forms/forms.routes')
      .then(m => m.FORMS_ROUTES)
  },
  {
    path: 'reports',
    loadChildren: () => import('./features/reports/reports.routes')
      .then(m => m.REPORTS_ROUTES)
  },
  { path: '**', redirectTo: '' }
];
```

### Forms Routes (`forms.routes.ts`)

```typescript
export const FORMS_ROUTES: Routes = [
  { path: '', component: FormsHubComponent },
  {
    path: 'addresses',
    loadComponent: () => import('../address/address-list.component')
      .then(m => m.AddressListComponent)
  },
  {
    path: 'clients',
    loadComponent: () => import('../client/client-list.component')
      .then(m => m.ClientListComponent)
  },
  {
    path: 'reservations',
    loadComponent: () => import('../reservation/reservation-list.component')
      .then(m => m.ReservationListComponent)
  },
  {
    path: 'reservation-statuses',
    loadComponent: () => import('../reservation-status/reservation-status-list.component')
      .then(m => m.ReservationStatusListComponent)
  },
  {
    path: 'payments',
    loadComponent: () => import('../payment/payment-list.component')
      .then(m => m.PaymentListComponent)
  },
  {
    path: 'payment-methods',
    loadComponent: () => import('../payment-method/payment-method-list.component')
      .then(m => m.PaymentMethodListComponent)
  },
  {
    path: 'rooms',
    loadComponent: () => import('../room/room-list.component')
      .then(m => m.RoomListComponent)
  },
  {
    path: 'room-statuses',
    loadComponent: () => import('../room-status/room-status-list.component')
      .then(m => m.RoomStatusListComponent)
  },
  {
    path: 'room-types',
    loadComponent: () => import('../room-type/room-type-list.component')
      .then(m => m.RoomTypeListComponent)
  },
  {
    path: 'rates',
    loadComponent: () => import('../rate/rate-list.component')
      .then(m => m.RateListComponent)
  },
  {
    path: 'room-reservations',
    loadComponent: () => import('../room-reservation/room-reservation-list.component')
      .then(m => m.RoomReservationListComponent)
  }
];
```

### Reports Routes (`reports.routes.ts`)

```typescript
export const REPORTS_ROUTES: Routes = [
  { path: '', component: ReportsHubComponent },
  {
    path: 'client-reservations',
    loadComponent: () => import('./client-reservations/client-reservations-report.component')
      .then(m => m.ClientReservationsReportComponent)
  },
  {
    path: 'payment-methods',
    loadComponent: () => import('./payment-methods/payment-methods-report.component')
      .then(m => m.PaymentMethodsReportComponent)
  },
  {
    path: 'room-statuses',
    loadComponent: () => import('./room-statuses/room-statuses-report.component')
      .then(m => m.RoomStatusesReportComponent)
  }
];
```

### URL Map (Swing screen → Angular route)

| Swing Screen | Angular Route | Component |
|-------------|---------------|-----------|
| MainMenuFrame | `/` | HomeComponent |
| FormsFrame | `/forms` | FormsHubComponent |
| ReportsFrame | `/reports` | ReportsHubComponent |
| AddressTableFrame | `/forms/addresses` | AddressListComponent |
| ClientFrame | `/forms/clients` | ClientListComponent |
| ReservationTableFrame | `/forms/reservations` | ReservationListComponent |
| ReservationStatusTableFrame | `/forms/reservation-statuses` | ReservationStatusListComponent |
| PaymentTableFrame | `/forms/payments` | PaymentListComponent |
| PaymentMethodTableFrame | `/forms/payment-methods` | PaymentMethodListComponent |
| RoomTableFrame | `/forms/rooms` | RoomListComponent |
| RoomStatusTableFrame | `/forms/room-statuses` | RoomStatusListComponent |
| RoomTypeTableFrame | `/forms/room-types` | RoomTypeListComponent |
| RateTableFrame | `/forms/rates` | RateListComponent |
| RoomXReservationTableFrame | `/forms/room-reservations` | RoomReservationListComponent |
| ClientReservationsReport | `/reports/client-reservations` | ClientReservationsReportComponent |
| PaymentReportTableFrame | `/reports/payment-methods` | PaymentMethodsReportComponent |
| RoomStatusReportTableFrame | `/reports/room-statuses` | RoomStatusesReportComponent |

---

## Component Design Patterns

### Pattern 1: List Component (used by all 11 entity forms)

Each list component follows this template:

```
┌─ Toolbar ─────────────────────────────────┐
│  <Entity Name>          [Add] [Remove]    │
├───────────────────────────────────────────┤
│  mat-table                                │
│  ┌────┬────────┬────────┬────────┐       │
│  │ ○  │ Col 1  │ Col 2  │ Col 3  │       │
│  ├────┼────────┼────────┼────────┤       │
│  │ ● → selected row highlighted  │       │
│  ├────┼────────┼────────┼────────┤       │
│  │ ○  │ data   │ data   │ data   │       │
│  └────┴────────┴────────┴────────┘       │
└───────────────────────────────────────────┘
```

**Behavioral mapping** (Swing → Angular):
| Swing | Angular |
|-------|---------|
| JTable + DefaultTableModel | `mat-table` + `MatTableDataSource` |
| Single-row selection | Radio-button column or click-to-select with `selectedRow` property |
| Add button → modal JDialog | Add button → `MatDialog.open(FormDialogComponent)` |
| Remove button → service.remove() | Remove button → HTTP DELETE → refresh table |
| Table auto-refresh after save | `afterClosed()` subscription → re-fetch from API |

**Implementation sketch** (pseudocode — actual code produced by implementers):
```typescript
@Component({ standalone: true, imports: [...] })
export class EntityListComponent implements OnInit {
  dataSource = new MatTableDataSource<EntityResponse>();
  displayedColumns = ['select', 'col1', 'col2', ...];
  selectedRow: EntityResponse | null = null;

  constructor(
    private entityService: EntityService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void { this.loadData(); }

  loadData(): void {
    this.entityService.findAll().subscribe(data => this.dataSource.data = data);
  }

  openAddDialog(): void {
    const dialogRef = this.dialog.open(EntityFormDialogComponent, { width: '500px' });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadData();  // REQ-055: refresh after add
    });
  }

  remove(): void {
    if (!this.selectedRow) { this.snackBar.open('Select a row first'); return; }
    this.entityService.delete(this.selectedRow.id).subscribe({
      next: () => this.loadData(),   // REQ-055: refresh after remove
      error: (err) => this.snackBar.open(err.error.message)
    });
  }
}
```

### Pattern 2: Form Dialog Component (used by all 11 entity forms)

```
┌─ MatDialogTitle ──────────────────────┐
│  "Add <Entity>"                       │
├─ MatDialogContent ────────────────────┤
│  <form [formGroup]="form">            │
│    mat-form-field: Field 1            │
│    mat-form-field: Field 2            │
│    mat-select: Dropdown (loaded)      │
│    mat-datepicker: Date field         │
│    <mat-error> validation messages    │
│  </form>                              │
├─ MatDialogActions ────────────────────┤
│  [Cancel]                  [Save]     │
└───────────────────────────────────────┘
```

**Behavioral mapping** (Swing → Angular):
| Swing | Angular |
|-------|---------|
| GridLayout (label + field pairs) | `mat-form-field` with `mat-label` |
| JComboBox loaded via service.findAll() | `mat-select` + `*ngFor` over options fetched in `ngOnInit` |
| JDateChooser | `mat-datepicker` |
| JTextField | `matInput` text field |
| JOptionPane validation alert | `<mat-error>` inline + `MatSnackBar` for server errors |
| modal=true, HIDE_ON_CLOSE | `MatDialog` with `disableClose: false` |
| FormPanel.getEntityFromForm() | `this.form.value` → `EntityRequest` object |
| validator.validate() → Optional | ReactiveForm validators (sync, matching backend rules) |

**Implementation sketch**:
```typescript
@Component({ standalone: true, imports: [...] })
export class EntityFormDialogComponent implements OnInit {
  form: FormGroup;

  // For dropdown fields — loaded on init
  relatedEntities: RelatedResponse[] = [];

  constructor(
    private fb: FormBuilder,
    private entityService: EntityService,
    private relatedService: RelatedService,
    private dialogRef: MatDialogRef<EntityFormDialogComponent>,
    private snackBar: MatSnackBar
  ) {
    this.form = this.fb.group({
      field1: ['', [Validators.required]],
      relatedId: [null, [Validators.required]],
      // ... per-entity fields with validators matching REQ-xxx
    });
  }

  ngOnInit(): void {
    // Load dropdown data (REQ-054: populated from live data)
    this.relatedService.findAll().subscribe(data => this.relatedEntities = data);
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.entityService.create(this.form.value).subscribe({
      next: () => this.dialogRef.close(true),
      error: (err) => {
        // REQ-052: display server validation errors
        if (err.error?.errors) {
          err.error.errors.forEach((e: any) =>
            this.form.get(e.field)?.setErrors({ serverError: e.message })
          );
        } else {
          this.snackBar.open(err.error?.message || 'Error saving');
        }
      }
    });
  }

  cancel(): void { this.dialogRef.close(false); }
}
```

### Pattern 3: Report Component (used by 3 reports)

```
┌─ Toolbar ─────────────────────────────────┐
│  <Report Name>                            │
├───────────────────────────────────────────┤
│  mat-table (read-only, no selection)      │
│  ┌────────┬────────┬────────┐            │
│  │ Col 1  │ Col 2  │ Col 3  │            │
│  ├────────┼────────┼────────┤            │
│  │ data   │ data   │ count  │            │
│  └────────┴────────┴────────┘            │
└───────────────────────────────────────────┘
```

No Add/Remove buttons. Data loaded once on init. Read-only.

---

## Service Pattern

Every Angular service follows this pattern:

```typescript
@Injectable({ providedIn: 'root' })
export class EntityService {
  private readonly apiUrl = '/api/entities';

  constructor(private http: HttpClient) {}

  findAll(): Observable<EntityResponse[]> {
    return this.http.get<EntityResponse[]>(this.apiUrl);
  }

  create(request: EntityRequest): Observable<EntityResponse> {
    return this.http.post<EntityResponse>(this.apiUrl, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
```

For `RoomReservationService`, `delete` takes `roomId` + `reservationId` as body instead of path param.

For `ReportService`, only `findAll`-style methods exist (GET only).

---

## Shared Components

### 1. DataTableComponent (optional extraction)
If the 11 list components share enough boilerplate, a shared `DataTableComponent` can be extracted:
- Inputs: `columns: ColumnDef[]`, `data: any[]`, `selectable: boolean`
- Outputs: `rowSelected: EventEmitter<any>`

**Decision**: Start with inline `mat-table` in each list component. Extract shared component only if >80% duplication is confirmed during implementation. Premature abstraction is worse than mild repetition.

### 2. ConfirmDialogComponent
Generic "Are you sure?" confirmation dialog — used before delete operations if desired (the Swing app does NOT confirm deletes, so this is optional UX enhancement).

### 3. ValidationErrorsComponent
Displays `<mat-error>` messages from both client-side form validation and server-side error responses.

---

## Error Handling Strategy

### HTTP Interceptor (`api-error.interceptor.ts`)
- Intercepts all HTTP responses
- 400: Passes through to component (form-level handling)
- 401/403: Redirect to login (future — not in scope)
- 404: `MatSnackBar` notification "Record not found"
- 409: `MatSnackBar` notification with server message (e.g., "Cannot delete: in use")
- 500: `MatSnackBar` notification "Server error, please try again"
- Network error: `MatSnackBar` notification "Cannot reach server"

### Component-Level Error Handling
- 400 validation errors: Map to form field errors for inline display (REQ-052)
- Other errors: Interceptor handles globally

---

## Angular Material Modules Used

| Module | Usage |
|--------|-------|
| `MatTableModule` | Data tables for all list/report screens |
| `MatButtonModule` | Add, Remove, Save, Cancel buttons |
| `MatDialogModule` | Add form dialogs |
| `MatFormFieldModule` | Form field wrappers with labels |
| `MatInputModule` | Text inputs |
| `MatSelectModule` | Dropdown selects for FK references |
| `MatDatepickerModule` | Date pickers (payment date, reservation dates) |
| `MatNativeDateModule` | Date adapter for datepicker |
| `MatSnackBarModule` | Toast notifications for errors/success |
| `MatToolbarModule` | Page headers |
| `MatIconModule` | Button icons |
| `MatRadioModule` | Row selection in tables |
| `MatCardModule` | Hub page layout (forms hub, reports hub) |
| `ReactiveFormsModule` | Reactive form validation |
| `RouterModule` | Navigation |

---

## Naming Conventions

### Angular Files
| Type | Pattern | Example |
|------|---------|---------|
| List component | `<domain>-list.component.ts` | `client-list.component.ts` |
| Form dialog | `<domain>-form-dialog.component.ts` | `client-form-dialog.component.ts` |
| Service | `<domain>.service.ts` | `client.service.ts` |
| Model/interfaces | `<domain>.model.ts` | `client.model.ts` |
| Routes | `<domain>.routes.ts` | `client.routes.ts` |
| Report component | `<domain>-report.component.ts` | `client-reservations-report.component.ts` |

### TypeScript Interfaces
| Type | Pattern | Example |
|------|---------|---------|
| API response | `<Entity>Response` | `ClientResponse` |
| API request | `<Entity>Request` | `ClientRequest` |
| Column definition | `ColumnDef` | (shared) |

### CSS Classes
Follow Angular Material conventions. Custom styles scoped per component via `ViewEncapsulation.Emulated` (default).
