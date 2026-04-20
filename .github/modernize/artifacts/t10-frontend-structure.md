# t10 — Angular Project Structure

## Project: `reservation-web/` (sibling to src/, pom.xml)

### Technology
- Angular 17.3.x (standalone components, no NgModules)
- Angular Material 17.x (indigo-pink theme)
- TypeScript strict mode
- SCSS
- Reactive Forms
- Lazy-loaded feature routes

### Key Configuration
- `proxy.conf.json`: proxies `/api` → `http://localhost:8080`
- `angular.json`: serve options include proxyConfig
- `package.json` start script: `ng serve --proxy-config proxy.conf.json`
- `tsconfig.json`: `strict: true`, `strictTemplates: true`

### File Inventory (62 TypeScript files)

#### Core (`core/`)
| File | Purpose |
|------|---------|
| `interceptors/api-error.interceptor.ts` | Global HTTP error interceptor (0/400/404/409/5xx handling) |
| `models/error-response.model.ts` | Typed API error response interface |

#### Shared (`shared/`)
| File | Purpose |
|------|---------|
| `components/data-table/data-table.component.ts` | Reusable mat-table wrapper with sorting, pagination, delete action, loading/empty states |
| `components/confirm-dialog/confirm-dialog.component.ts` | Generic confirmation dialog for destructive actions |
| `components/validation-errors/validation-errors.component.ts` | Reusable field validation error display |
| `models/column-def.model.ts` | Table column definition interface |
| `pipes/date-format.pipe.ts` | Consistent dd-MM-yyyy date formatting |
| `services/notification.service.ts` | Snackbar notification service (success/error/info) |

#### App Shell
| File | Purpose |
|------|---------|
| `app.component.ts` | Shell with Material sidenav, toolbar, responsive hamburger menu |
| `app.component.html` | Template: sidenav-container with nav groups + router-outlet |
| `app.component.scss` | Shell styles: sidebar 240px, active link indicator, sticky toolbar |
| `app.config.ts` | Providers: router, animations, HttpClient with error interceptor |
| `app.routes.ts` | Top-level routes: Home, Forms (lazy), Reports (lazy), wildcard |

#### Features — 11 CRUD Domains
Each domain has 4 files: `*.model.ts`, `*.service.ts`, `*-list.component.ts`, `*-form-dialog.component.ts`

| Domain | API Path | Form Fields |
|--------|----------|-------------|
| address | `/api/addresses` | street, houseNumber, flatNumber, city, postalCode |
| client | `/api/clients` | name, surname, pesel, phoneNumber, email, addressId (dropdown) |
| reservation-status | `/api/reservation-statuses` | status |
| payment-method | `/api/payment-methods` | name |
| payment | `/api/payments` | paymentMethodId (dropdown), value, dateOfPayment (datepicker) |
| reservation | `/api/reservations` | reservationStatusId, paymentId, clientId (dropdowns), fromDate, toDate (datepickers), amount |
| room-status | `/api/room-statuses` | status, statusDescription |
| room-type | `/api/room-types` | description, multiplier (1-10) |
| room | `/api/rooms` | roomStatusId (dropdown), numberOfPeople (1-5), description |
| rate | `/api/rates` | roomId, roomTypeId (dropdowns), defaultRate |
| room-reservation | `/api/room-reservations` | reservationId, roomId (dropdowns), roomPrice |

#### Features — Hub Components
| File | Purpose |
|------|---------|
| `features/home/home.component.ts` | Dashboard with quick actions + nav tiles |
| `features/forms/forms-hub.component.ts` | Router-outlet wrapper for forms routes |
| `features/forms/forms.routes.ts` | Lazy routes for all 11 CRUD entities |
| `features/reports/reports-hub.component.ts` | Router-outlet wrapper for report routes |
| `features/reports/reports.routes.ts` | Lazy routes for 3 report pages |

#### Features — Reports
| File | API Path |
|------|----------|
| `reports/client-reservations/client-reservations-report.component.ts` | `/api/reports/client-reservation-counts` |
| `reports/payment-methods/payment-methods-report.component.ts` | `/api/reports/payment-method-counts` |
| `reports/room-statuses/room-statuses-report.component.ts` | `/api/reports/room-status-counts` |

### Routing Map

| Route | Component | Lazy |
|-------|-----------|------|
| `/` | HomeComponent | No |
| `/forms/addresses` | AddressListComponent | Yes |
| `/forms/clients` | ClientListComponent | Yes |
| `/forms/reservation-statuses` | ReservationStatusListComponent | Yes |
| `/forms/payment-methods` | PaymentMethodListComponent | Yes |
| `/forms/payments` | PaymentListComponent | Yes |
| `/forms/reservations` | ReservationListComponent | Yes |
| `/forms/room-statuses` | RoomStatusListComponent | Yes |
| `/forms/room-types` | RoomTypeListComponent | Yes |
| `/forms/rooms` | RoomListComponent | Yes |
| `/forms/rates` | RateListComponent | Yes |
| `/forms/room-reservations` | RoomReservationListComponent | Yes |
| `/reports/client-reservations` | ClientReservationsReportComponent | Yes |
| `/reports/payment-methods` | PaymentMethodsReportComponent | Yes |
| `/reports/room-statuses` | RoomStatusesReportComponent | Yes |
| `**` | → redirect to `/` | - |

### Build Status
- `ng build`: **PASS** (688 KB initial, warning on 500 KB budget — expected with Material)
- All 62 TypeScript files compile under strict mode
