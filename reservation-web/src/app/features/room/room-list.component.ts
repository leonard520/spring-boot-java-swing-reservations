import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { DataTableComponent } from '../../shared/components/data-table/data-table.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { NotificationService } from '../../shared/services/notification.service';
import { ColumnDef } from '../../shared/models/column-def.model';
import { RoomService } from './room.service';
import { Room } from './room.model';
import { RoomFormDialogComponent } from './room-form-dialog.component';

@Component({
  selector: 'app-room-list',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatDialogModule, DataTableComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">Rooms</h1>
      <button mat-flat-button color="primary" (click)="openAddDialog()">
        <mat-icon>add</mat-icon> Add Room
      </button>
    </div>
    <app-data-table [columns]="columns" [data]="items" [loading]="loading" entityName="rooms" (onDelete)="confirmDelete($event)"></app-data-table>
  `,
})
export class RoomListComponent implements OnInit {
  items: Room[] = [];
  loading = false;
  columns: ColumnDef[] = [
    { key: 'roomStatus', header: 'Room Status', sortable: true, format: (v) => {
      const rs = v as Room['roomStatus'];
      return rs ? `${rs.status} ${rs.statusDescription}` : '';
    }},
    { key: 'numberOfPeople', header: 'Number of People', sortable: true, align: 'right' },
    { key: 'description', header: 'Description', sortable: true },
  ];

  constructor(private service: RoomService, private dialog: MatDialog, private notification: NotificationService) {}
  ngOnInit(): void { this.loadData(); }

  loadData(): void {
    this.loading = true;
    this.service.findAll().subscribe({ next: d => { this.items = d; this.loading = false; }, error: () => { this.loading = false; } });
  }

  openAddDialog(): void {
    const ref = this.dialog.open(RoomFormDialogComponent, { width: '480px' });
    ref.afterClosed().subscribe(r => { if (r) this.loadData(); });
  }

  confirmDelete(item: Room): void {
    const ref = this.dialog.open(ConfirmDialogComponent, { data: { title: 'Confirm Delete', message: 'Are you sure you want to delete this room?' } });
    ref.afterClosed().subscribe(c => { if (c) this.service.delete(item.id).subscribe({ next: () => { this.notification.success('Room deleted'); this.loadData(); } }); });
  }
}
