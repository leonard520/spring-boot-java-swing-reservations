import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule, MatSidenav } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';

interface NavItem {
  label: string;
  route: string;
  icon: string;
}

interface NavGroup {
  header: string;
  items: NavItem[];
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  @ViewChild('sidenav') sidenav!: MatSidenav;
  isMobile = false;

  navGroups: NavGroup[] = [
    {
      header: 'Forms',
      items: [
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
      ],
    },
    {
      header: 'Reports',
      items: [
        { label: 'Payment Methods', route: '/reports/payment-methods', icon: 'bar_chart' },
        { label: 'Room Statuses', route: '/reports/room-statuses', icon: 'assessment' },
        { label: 'Client Reservations', route: '/reports/client-reservations', icon: 'table_chart' },
      ],
    },
  ];

  constructor(private breakpointObserver: BreakpointObserver) {
    this.breakpointObserver
      .observe([Breakpoints.Handset])
      .subscribe(result => {
        this.isMobile = result.matches;
      });
  }

  onNavClick(): void {
    if (this.isMobile) {
      this.sidenav.close();
    }
  }
}
