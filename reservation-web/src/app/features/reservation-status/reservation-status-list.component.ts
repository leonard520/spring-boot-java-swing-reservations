import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { DataTableComponent } from '../../shared/components/data-table/data-table.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { NotificationService } from '../../shared/services/notification.service';
import { ColumnDef } from '../../shared/models/column-def.model';
import { ReservationStatusService } from './reservation-status.service';
import { ReservationStatus } from './reservation-status.model';
import { ReservationStatusFormDialogComponent } from './reservation-status-form-dialog.component';

@Component({
  selector: 'app-reservation-status-list',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatDialogModule, DataTableComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">Reservation Statuses</h1>
      <button mat-flat-button color="primary" (click)="openAddDialog()">
        <mat-icon>add</mat-icon> Add Reservation Status
      </button>
    </div>
    <app-data-table
      [columns]="columns" [data]="items" [loading]="loading"
      entityName="reservation statuses" (onDelete)="confirmDelete($event)">
    </app-data-table>
  `,
})
export class ReservationStatusListComponent implements OnInit {
  items: ReservationStatus[] = [];
  loading = false;
  columns: ColumnDef[] = [
    { key: 'status', header: 'Reservation Status', sortable: true },
  ];

  constructor(
    private service: ReservationStatusService,
    private dialog: MatDialog,
    private notification: NotificationService,
  ) {}

  ngOnInit(): void { this.loadData(); }

  loadData(): void {
    this.loading = true;
    this.service.findAll().subscribe({
      next: data => { this.items = data; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  openAddDialog(): void {
    const ref = this.dialog.open(ReservationStatusFormDialogComponent, { width: '480px' });
    ref.afterClosed().subscribe(r => { if (r) this.loadData(); });
  }

  confirmDelete(item: ReservationStatus): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Confirm Delete', message: 'Are you sure you want to delete this reservation status?' },
    });
    ref.afterClosed().subscribe(c => {
      if (c) this.service.delete(item.id).subscribe({
        next: () => { this.notification.success('Reservation status deleted'); this.loadData(); },
      });
    });
  }
}
