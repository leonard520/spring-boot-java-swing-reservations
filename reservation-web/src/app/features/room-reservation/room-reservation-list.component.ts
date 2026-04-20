import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { DataTableComponent } from '../../shared/components/data-table/data-table.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { NotificationService } from '../../shared/services/notification.service';
import { ColumnDef } from '../../shared/models/column-def.model';
import { RoomReservationService } from './room-reservation.service';
import { RoomReservation } from './room-reservation.model';
import { RoomReservationFormDialogComponent } from './room-reservation-form-dialog.component';

@Component({
  selector: 'app-room-reservation-list',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatDialogModule, DataTableComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">Room Reservations</h1>
      <button mat-flat-button color="primary" (click)="openAddDialog()">
        <mat-icon>add</mat-icon> Add Room Reservation
      </button>
    </div>
    <app-data-table [columns]="columns" [data]="items" [loading]="loading" entityName="room reservations" (onDelete)="confirmDelete($event)"></app-data-table>
  `,
})
export class RoomReservationListComponent implements OnInit {
  items: RoomReservation[] = [];
  loading = false;
  columns: ColumnDef[] = [
    { key: 'room.description', header: 'Room', sortable: true },
    { key: 'room.numberOfPeople', header: 'Capacity', sortable: true, align: 'right' },
    { key: 'reservation.clientName', header: 'Client', sortable: true },
    { key: 'reservation.fromDate', header: 'From Date', sortable: true, type: 'date' },
    { key: 'reservation.toDate', header: 'To Date', sortable: true, type: 'date' },
    { key: 'roomPrice', header: 'Room Price', sortable: true, align: 'right' },
  ];

  constructor(private service: RoomReservationService, private dialog: MatDialog, private notification: NotificationService) {}
  ngOnInit(): void { this.loadData(); }

  loadData(): void {
    this.loading = true;
    this.service.findAll().subscribe({ next: d => { this.items = d; this.loading = false; }, error: () => { this.loading = false; } });
  }

  openAddDialog(): void {
    const ref = this.dialog.open(RoomReservationFormDialogComponent, { width: '480px' });
    ref.afterClosed().subscribe(r => { if (r) this.loadData(); });
  }

  confirmDelete(item: RoomReservation): void {
    const ref = this.dialog.open(ConfirmDialogComponent, { data: { title: 'Confirm Delete', message: 'Are you sure you want to delete this room reservation?' } });
    ref.afterClosed().subscribe(c => {
      if (c) this.service.delete({ roomId: item.roomId, reservationId: item.reservationId }).subscribe({
        next: () => { this.notification.success('Room reservation deleted'); this.loadData(); },
      });
    });
  }
}
