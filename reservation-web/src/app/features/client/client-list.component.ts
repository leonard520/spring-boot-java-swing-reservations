import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { DataTableComponent } from '../../shared/components/data-table/data-table.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { NotificationService } from '../../shared/services/notification.service';
import { ColumnDef } from '../../shared/models/column-def.model';
import { ClientService } from './client.service';
import { Client } from './client.model';
import { ClientFormDialogComponent } from './client-form-dialog.component';
import { formatAddress } from '../address/address.model';

@Component({
  selector: 'app-client-list',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatDialogModule, DataTableComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">Clients</h1>
      <button mat-flat-button color="primary" (click)="openAddDialog()">
        <mat-icon>add</mat-icon> Add Client
      </button>
    </div>
    <app-data-table
      [columns]="columns"
      [data]="clients"
      [loading]="loading"
      entityName="clients"
      (onDelete)="confirmDelete($event)">
    </app-data-table>
  `,
})
export class ClientListComponent implements OnInit {
  clients: Client[] = [];
  loading = false;

  columns: ColumnDef[] = [
    { key: 'name', header: 'Name', sortable: true },
    { key: 'surname', header: 'Surname', sortable: true },
    { key: 'pesel', header: 'PESEL' },
    { key: 'phoneNumber', header: 'Phone Number' },
    { key: 'email', header: 'Email', sortable: true },
    { key: 'address', header: 'Address', format: (v) => {
      const a = v as Client['address'];
      return a ? formatAddress(a as Client['address']) : '';
    }},
  ];

  constructor(
    private clientService: ClientService,
    private dialog: MatDialog,
    private notification: NotificationService,
  ) {}

  ngOnInit(): void { this.loadData(); }

  loadData(): void {
    this.loading = true;
    this.clientService.findAll().subscribe({
      next: data => { this.clients = data; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  openAddDialog(): void {
    const dialogRef = this.dialog.open(ClientFormDialogComponent, { width: '480px' });
    dialogRef.afterClosed().subscribe(result => { if (result) this.loadData(); });
  }

  confirmDelete(client: Client): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Confirm Delete', message: 'Are you sure you want to delete this client?' },
    });
    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.clientService.delete(client.id).subscribe({
          next: () => { this.notification.success('Client deleted'); this.loadData(); },
        });
      }
    });
  }
}
