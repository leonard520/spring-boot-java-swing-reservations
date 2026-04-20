import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { DataTableComponent } from '../../shared/components/data-table/data-table.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { NotificationService } from '../../shared/services/notification.service';
import { ColumnDef } from '../../shared/models/column-def.model';
import { PaymentService } from './payment.service';
import { Payment } from './payment.model';
import { PaymentFormDialogComponent } from './payment-form-dialog.component';

@Component({
  selector: 'app-payment-list',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatDialogModule, DataTableComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">Payments</h1>
      <button mat-flat-button color="primary" (click)="openAddDialog()">
        <mat-icon>add</mat-icon> Add Payment
      </button>
    </div>
    <app-data-table
      [columns]="columns" [data]="items" [loading]="loading"
      entityName="payments" (onDelete)="confirmDelete($event)">
    </app-data-table>
  `,
})
export class PaymentListComponent implements OnInit {
  items: Payment[] = [];
  loading = false;
  columns: ColumnDef[] = [
    { key: 'paymentMethod.name', header: 'Payment Method', sortable: true },
    { key: 'value', header: 'Value', sortable: true, align: 'right' },
    { key: 'dateOfPayment', header: 'Date of Payment', sortable: true, type: 'date' },
  ];

  constructor(private service: PaymentService, private dialog: MatDialog, private notification: NotificationService) {}
  ngOnInit(): void { this.loadData(); }

  loadData(): void {
    this.loading = true;
    this.service.findAll().subscribe({
      next: d => { this.items = d; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  openAddDialog(): void {
    const ref = this.dialog.open(PaymentFormDialogComponent, { width: '480px' });
    ref.afterClosed().subscribe(r => { if (r) this.loadData(); });
  }

  confirmDelete(item: Payment): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Confirm Delete', message: 'Are you sure you want to delete this payment?' },
    });
    ref.afterClosed().subscribe(c => {
      if (c) this.service.delete(item.id).subscribe({
        next: () => { this.notification.success('Payment deleted'); this.loadData(); },
      });
    });
  }
}
