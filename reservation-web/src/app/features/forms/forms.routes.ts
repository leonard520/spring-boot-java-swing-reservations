import { Routes } from '@angular/router';

export const FORMS_ROUTES: Routes = [
  {
    path: 'addresses',
    loadComponent: () => import('../address/address-list.component')
      .then(m => m.AddressListComponent),
  },
  {
    path: 'clients',
    loadComponent: () => import('../client/client-list.component')
      .then(m => m.ClientListComponent),
  },
  {
    path: 'reservations',
    loadComponent: () => import('../reservation/reservation-list.component')
      .then(m => m.ReservationListComponent),
  },
  {
    path: 'reservation-statuses',
    loadComponent: () => import('../reservation-status/reservation-status-list.component')
      .then(m => m.ReservationStatusListComponent),
  },
  {
    path: 'payments',
    loadComponent: () => import('../payment/payment-list.component')
      .then(m => m.PaymentListComponent),
  },
  {
    path: 'payment-methods',
    loadComponent: () => import('../payment-method/payment-method-list.component')
      .then(m => m.PaymentMethodListComponent),
  },
  {
    path: 'rooms',
    loadComponent: () => import('../room/room-list.component')
      .then(m => m.RoomListComponent),
  },
  {
    path: 'room-statuses',
    loadComponent: () => import('../room-status/room-status-list.component')
      .then(m => m.RoomStatusListComponent),
  },
  {
    path: 'room-types',
    loadComponent: () => import('../room-type/room-type-list.component')
      .then(m => m.RoomTypeListComponent),
  },
  {
    path: 'rates',
    loadComponent: () => import('../rate/rate-list.component')
      .then(m => m.RateListComponent),
  },
  {
    path: 'room-reservations',
    loadComponent: () => import('../room-reservation/room-reservation-list.component')
      .then(m => m.RoomReservationListComponent),
  },
];
