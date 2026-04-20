import { Routes } from '@angular/router';

export const REPORTS_ROUTES: Routes = [
  {
    path: 'client-reservations',
    loadComponent: () => import('./client-reservations/client-reservations-report.component')
      .then(m => m.ClientReservationsReportComponent),
  },
  {
    path: 'payment-methods',
    loadComponent: () => import('./payment-methods/payment-methods-report.component')
      .then(m => m.PaymentMethodsReportComponent),
  },
  {
    path: 'room-statuses',
    loadComponent: () => import('./room-statuses/room-statuses-report.component')
      .then(m => m.RoomStatusesReportComponent),
  },
];
