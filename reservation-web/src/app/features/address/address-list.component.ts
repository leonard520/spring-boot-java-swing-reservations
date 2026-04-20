import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { DataTableComponent } from '../../shared/components/data-table/data-table.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { NotificationService } from '../../shared/services/notification.service';
import { ColumnDef } from '../../shared/models/column-def.model';
import { AddressService } from './address.service';
import { Address } from './address.model';
import { AddressFormDialogComponent } from './address-form-dialog.component';

@Component({
  selector: 'app-address-list',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatDialogModule, DataTableComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">Addresses</h1>
      <button mat-flat-button color="primary" (click)="openAddDialog()">
        <mat-icon>add</mat-icon> Add Address
      </button>
    </div>
    <app-data-table
      [columns]="columns"
      [data]="addresses"
      [loading]="loading"
      entityName="addresses"
      (onDelete)="confirmDelete($event)">
    </app-data-table>
  `,
})
export class AddressListComponent implements OnInit {
  addresses: Address[] = [];
  loading = false;

  columns: ColumnDef[] = [
    { key: 'street', header: 'Street', sortable: true },
    { key: 'houseNumber', header: 'House Number', sortable: true },
    { key: 'flatNumber', header: 'Flat Number', sortable: true },
    { key: 'city', header: 'City', sortable: true },
    { key: 'postalCode', header: 'Postal Code', sortable: true },
  ];

  constructor(
    private addressService: AddressService,
    private dialog: MatDialog,
    private notification: NotificationService,
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.addressService.findAll().subscribe({
      next: data => { this.addresses = data; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  openAddDialog(): void {
    const dialogRef = this.dialog.open(AddressFormDialogComponent, { width: '480px' });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadData();
    });
  }

  confirmDelete(address: Address): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Confirm Delete',
        message: 'Are you sure you want to delete this address?',
      },
    });
    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.addressService.delete(address.id).subscribe({
          next: () => {
            this.notification.success('Address deleted');
            this.loadData();
          },
        });
      }
    });
  }
}
