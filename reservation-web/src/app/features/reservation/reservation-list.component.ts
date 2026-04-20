import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { DataTableComponent } from '../../shared/components/data-table/data-table.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { NotificationService } from '../../shared/services/notification.service';
import { ColumnDef } from '../../shared/models/column-def.model';
import { ReservationService } from './reservation.service';
import { Reservation } from './reservation.model';
import { ReservationFormDialogComponent } from './reservation-form-dialog.component';

@Component({
  selector: 'app-reservation-list',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatDialogModule, DataTableComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">Reservations</h1>
      <button mat-flat-button color="primary" (click)="openAddDialog()">
        <mat-icon>add</mat-icon> Add Reservation
      </button>
    </div>
    <app-data-table
      [columns]="columns" [data]="items" [loading]="loading"
      entityName="reservations" (onDelete)="confirmDelete($event)">
    </app-data-table>
  `,
})
export class ReservationListComponent implements OnInit {
  items: Reservation[] = [];
  loading = false;
  columns: ColumnDef[] = [
    { key: 'reservationStatus.status', header: 'Reservation Status', sortable: true },
    { key: 'payment.paymentMethod.name', header: 'Payment' },
    { key: 'client', header: 'Client', sortable: true, format: (v) => {
      const c = v as Reservation['client'];
      return c ? `${c.name} ${c.surname}` : '';
    }},
    { key: 'fromDate', header: 'From Date', sortable: true, type: 'date' },
    { key: 'toDate', header: 'To Date', sortable: true, type: 'date' },
    { key: 'reservationDate', header: 'Reservation Date', sortable: true, type: 'date' },
    { key: 'amount', header: 'Amount', sortable: true, align: 'right' },
  ];

  constructor(private service: ReservationService, private dialog: MatDialog, private notification: NotificationService) {}
  ngOnInit(): void { this.loadData(); }

  loadData(): void {
    this.loading = true;
    this.service.findAll().subscribe({
      next: d => { this.items = d; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  openAddDialog(): void {
    const ref = this.dialog.open(ReservationFormDialogComponent, { width: '480px' });
    ref.afterClosed().subscribe(r => { if (r) this.loadData(); });
  }

  confirmDelete(item: Reservation): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Confirm Delete', message: 'Are you sure you want to delete this reservation?' },
    });
    ref.afterClosed().subscribe(c => {
      if (c) this.service.delete(item.id).subscribe({
        next: () => { this.notification.success('Reservation deleted'); this.loadData(); },
      });
    });
  }
}
