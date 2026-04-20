import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { DataTableComponent } from '../../../shared/components/data-table/data-table.component';
import { ColumnDef } from '../../../shared/models/column-def.model';

interface RoomStatusReport {
  status: string;
  count: number;
}

@Component({
  selector: 'app-room-statuses-report',
  standalone: true,
  imports: [CommonModule, DataTableComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">Room Statuses Report</h1>
    </div>
    <app-data-table
      [columns]="columns" [data]="items" [loading]="loading"
      entityName="room statuses" [showActions]="false" [showPagination]="false">
    </app-data-table>
  `,
})
export class RoomStatusesReportComponent implements OnInit {
  items: RoomStatusReport[] = [];
  loading = false;
  columns: ColumnDef[] = [
    { key: 'status', header: 'Room Status', sortable: true },
    { key: 'count', header: 'Number of Rooms', sortable: true, align: 'right' },
  ];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loading = true;
    this.http.get<RoomStatusReport[]>('/api/reports/room-statuses').subscribe({
      next: d => { this.items = d; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }
}
