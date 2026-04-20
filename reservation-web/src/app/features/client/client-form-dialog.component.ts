import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { ClientService } from './client.service';
import { AddressService } from '../address/address.service';
import { Address, formatAddress } from '../address/address.model';
import { NotificationService } from '../../shared/services/notification.service';

@Component({
  selector: 'app-client-form-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>Add Client</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="form-fields">
        <mat-form-field appearance="outline">
          <mat-label>Name</mat-label>
          <input matInput formControlName="name" maxlength="50">
          @if (form.get('name')?.hasError('required') && form.get('name')?.touched) {
            <mat-error>Name is required</mat-error>
          }
          @if (form.get('name')?.hasError('maxlength')) {
            <mat-error>Name must be at most 50 characters</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Surname</mat-label>
          <input matInput formControlName="surname" maxlength="50">
          @if (form.get('surname')?.hasError('required') && form.get('surname')?.touched) {
            <mat-error>Surname is required</mat-error>
          }
          @if (form.get('surname')?.hasError('maxlength')) {
            <mat-error>Surname must be at most 50 characters</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>PESEL</mat-label>
          <input matInput formControlName="pesel" maxlength="11">
          @if (form.get('pesel')?.hasError('required') && form.get('pesel')?.touched) {
            <mat-error>PESEL is required</mat-error>
          }
          @if (form.get('pesel')?.hasError('minlength') && form.get('pesel')?.touched) {
            <mat-error>PESEL must be exactly 11 characters</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Phone Number</mat-label>
          <input matInput formControlName="phoneNumber" maxlength="20">
          @if (form.get('phoneNumber')?.hasError('required') && form.get('phoneNumber')?.touched) {
            <mat-error>Phone number is required</mat-error>
          }
          @if (form.get('phoneNumber')?.hasError('maxlength')) {
            <mat-error>Phone number must be at most 20 characters</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Email</mat-label>
          <input matInput formControlName="email" maxlength="30">
          @if (form.get('email')?.hasError('required') && form.get('email')?.touched) {
            <mat-error>Email is required</mat-error>
          }
          @if (form.get('email')?.hasError('maxlength')) {
            <mat-error>Email must be at most 30 characters</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Address</mat-label>
          <mat-select formControlName="addressId">
            @for (addr of addresses; track addr.id) {
              <mat-option [value]="addr.id">{{ formatAddr(addr) }}</mat-option>
            }
          </mat-select>
          @if (form.get('addressId')?.hasError('required') && form.get('addressId')?.touched) {
            <mat-error>Address is required</mat-error>
          }
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close()">Cancel</button>
      <button mat-flat-button color="primary" (click)="save()" [disabled]="saving">
        {{ saving ? 'Saving...' : 'Save' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`.form-fields { display: flex; flex-direction: column; gap: 4px; min-width: 360px; }`],
})
export class ClientFormDialogComponent implements OnInit {
  form: FormGroup;
  addresses: Address[] = [];
  saving = false;

  constructor(
    public dialogRef: MatDialogRef<ClientFormDialogComponent>,
    private fb: FormBuilder,
    private clientService: ClientService,
    private addressService: AddressService,
    private notification: NotificationService,
  ) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(50)]],
      surname: ['', [Validators.required, Validators.maxLength(50)]],
      pesel: ['', [Validators.required, Validators.minLength(11), Validators.maxLength(11)]],
      phoneNumber: ['', [Validators.required, Validators.maxLength(20)]],
      email: ['', [Validators.required, Validators.maxLength(30)]],
      addressId: [null, Validators.required],
    });
  }

  ngOnInit(): void {
    this.addressService.findAll().subscribe(data => this.addresses = data);
  }

  formatAddr(a: Address): string {
    return formatAddress(a);
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    this.clientService.create(this.form.value).subscribe({
      next: () => { this.notification.success('Client created successfully'); this.dialogRef.close(true); },
      error: () => { this.saving = false; },
    });
  }
}
