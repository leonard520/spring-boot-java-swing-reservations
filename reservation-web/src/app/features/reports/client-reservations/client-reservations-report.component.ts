import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { DataTableComponent } from '../../../shared/components/data-table/data-table.component';
import { ColumnDef } from '../../../shared/models/column-def.model';

interface ClientReservationReport {
  name: string;
  email: string;
  count: number;
}

@Component({
  selector: 'app-client-reservations-report',
  standalone: true,
  imports: [CommonModule, DataTableComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">Client Reservations Report</h1>
    </div>
    <app-data-table
      [columns]="columns" [data]="items" [loading]="loading"
      entityName="client reservations" [showActions]="false" [showPagination]="false">
    </app-data-table>
  `,
})
export class ClientReservationsReportComponent implements OnInit {
  items: ClientReservationReport[] = [];
  loading = false;
  columns: ColumnDef[] = [
    { key: 'name', header: 'Name', sortable: true },
    { key: 'email', header: 'Email', sortable: true },
    { key: 'count', header: 'Number of Reservations', sortable: true, align: 'right' },
  ];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loading = true;
    this.http.get<ClientReservationReport[]>('/api/reports/client-reservations').subscribe({
      next: d => { this.items = d; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }
}
