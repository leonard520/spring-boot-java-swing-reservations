import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatGridListModule } from '@angular/material/grid-list';

interface QuickAction {
  label: string;
  route: string;
  icon: string;
}

interface NavTile {
  label: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatGridListModule,
  ],
  template: `
    <h1 class="page-title">Dashboard</h1>

    <mat-card class="dashboard-card">
      <mat-card-header>
        <mat-card-title>Quick Actions</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <div class="quick-actions">
          @for (action of quickActions; track action.route) {
            <button mat-stroked-button color="primary" [routerLink]="action.route">
              <mat-icon>{{ action.icon }}</mat-icon>
              {{ action.label }}
            </button>
          }
        </div>
      </mat-card-content>
    </mat-card>

    <mat-card class="dashboard-card">
      <mat-card-header>
        <mat-card-title>Forms</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <div class="nav-tiles">
          @for (tile of formsTiles; track tile.route) {
            <a [routerLink]="tile.route" class="nav-tile">
              <mat-icon>{{ tile.icon }}</mat-icon>
              <span>{{ tile.label }}</span>
            </a>
          }
        </div>
      </mat-card-content>
    </mat-card>

    <mat-card class="dashboard-card">
      <mat-card-header>
        <mat-card-title>Reports</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <div class="nav-tiles">
          @for (tile of reportsTiles; track tile.route) {
            <a [routerLink]="tile.route" class="nav-tile">
              <mat-icon>{{ tile.icon }}</mat-icon>
              <span>{{ tile.label }}</span>
            </a>
          }
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .dashboard-card {
      margin-bottom: 24px;
    }
    .quick-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      padding: 16px 0;
    }
    .quick-actions button {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .nav-tiles {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
      gap: 12px;
      padding: 16px 0;
    }
    .nav-tile {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 16px;
      border-radius: 8px;
      text-decoration: none;
      color: rgba(0, 0, 0, 0.87);
      background-color: #f5f5f5;
      transition: background-color 0.2s;
    }
    .nav-tile:hover {
      background-color: #e0e0e0;
    }
    .nav-tile mat-icon {
      color: #3f51b5;
    }
  `],
})
export class HomeComponent {
  quickActions: QuickAction[] = [
    { label: '+ New Client', route: '/forms/clients', icon: 'person_add' },
    { label: '+ New Reservation', route: '/forms/reservations', icon: 'event' },
    { label: '+ New Room', route: '/forms/rooms', icon: 'hotel' },
    { label: '+ New Payment', route: '/forms/payments', icon: 'payment' },
  ];

  formsTiles: NavTile[] = [
    { label: 'Addresses', route: '/forms/addresses', icon: 'location_on' },
    { label: 'Clients', route: '/forms/clients', icon: 'people' },
    { label: 'Reservation Statuses', route: '/forms/reservation-statuses', icon: 'bookmark' },
    { label: 'Payment Methods', route: '/forms/payment-methods', icon: 'credit_card' },
    { label: 'Payments', route: '/forms/payments', icon: 'payment' },
    { label: 'Reservations', route: '/forms/reservations', icon: 'event' },
    { label: 'Room Statuses', route: '/forms/room-statuses', icon: 'info' },
    { label: 'Room Types', route: '/forms/room-types', icon: 'category' },
    { label: 'Rooms', route: '/forms/rooms', icon: 'hotel' },
    { label: 'Rates', route: '/forms/rates', icon: 'attach_money' },
    { label: 'Room Reservations', route: '/forms/room-reservations', icon: 'meeting_room' },
  ];

  reportsTiles: NavTile[] = [
    { label: 'Payment Methods', route: '/reports/payment-methods', icon: 'bar_chart' },
    { label: 'Room Statuses', route: '/reports/room-statuses', icon: 'assessment' },
    { label: 'Client Reservations', route: '/reports/client-reservations', icon: 'table_chart' },
  ];
}
