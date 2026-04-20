import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { DataTableComponent } from '../../shared/components/data-table/data-table.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { NotificationService } from '../../shared/services/notification.service';
import { ColumnDef } from '../../shared/models/column-def.model';
import { RoomStatusService } from './room-status.service';
import { RoomStatus } from './room-status.model';
import { RoomStatusFormDialogComponent } from './room-status-form-dialog.component';

@Component({
  selector: 'app-room-status-list',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatDialogModule, DataTableComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">Room Statuses</h1>
      <button mat-flat-button color="primary" (click)="openAddDialog()">
        <mat-icon>add</mat-icon> Add Room Status
      </button>
    </div>
    <app-data-table
      [columns]="columns" [data]="items" [loading]="loading"
      entityName="room statuses" (onDelete)="confirmDelete($event)">
    </app-data-table>
  `,
})
export class RoomStatusListComponent implements OnInit {
  items: RoomStatus[] = [];
  loading = false;
  columns: ColumnDef[] = [
    { key: 'status', header: 'Room Status', sortable: true },
    { key: 'statusDescription', header: 'Description', sortable: true },
  ];

  constructor(private service: RoomStatusService, private dialog: MatDialog, private notification: NotificationService) {}
  ngOnInit(): void { this.loadData(); }

  loadData(): void {
    this.loading = true;
    this.service.findAll().subscribe({
      next: d => { this.items = d; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  openAddDialog(): void {
    const ref = this.dialog.open(RoomStatusFormDialogComponent, { width: '480px' });
    ref.afterClosed().subscribe(r => { if (r) this.loadData(); });
  }

  confirmDelete(item: RoomStatus): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Confirm Delete', message: 'Are you sure you want to delete this room status?' },
    });
    ref.afterClosed().subscribe(c => {
      if (c) this.service.delete(item.id).subscribe({
        next: () => { this.notification.success('Room status deleted'); this.loadData(); },
      });
    });
  }
}
