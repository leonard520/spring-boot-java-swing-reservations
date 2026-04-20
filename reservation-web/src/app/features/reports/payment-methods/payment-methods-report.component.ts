import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { DataTableComponent } from '../../../shared/components/data-table/data-table.component';
import { ColumnDef } from '../../../shared/models/column-def.model';

interface PaymentMethodReport {
  name: string;
  count: number;
}

@Component({
  selector: 'app-payment-methods-report',
  standalone: true,
  imports: [CommonModule, DataTableComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">Payment Methods Report</h1>
    </div>
    <app-data-table
      [columns]="columns" [data]="items" [loading]="loading"
      entityName="payment methods" [showActions]="false" [showPagination]="false">
    </app-data-table>
  `,
})
export class PaymentMethodsReportComponent implements OnInit {
  items: PaymentMethodReport[] = [];
  loading = false;
  columns: ColumnDef[] = [
    { key: 'name', header: 'Payment Method', sortable: true },
    { key: 'count', header: 'Payment Count', sortable: true, align: 'right' },
  ];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loading = true;
    this.http.get<PaymentMethodReport[]>('/api/reports/payment-methods').subscribe({
      next: d => { this.items = d; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }
}
