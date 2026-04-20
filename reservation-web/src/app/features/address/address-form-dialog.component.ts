import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AddressService } from './address.service';
import { NotificationService } from '../../shared/services/notification.service';

@Component({
  selector: 'app-address-form-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule,
    MatFormFieldModule, MatInputModule, MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>Add Address</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="form-fields">
        <mat-form-field appearance="outline">
          <mat-label>Street</mat-label>
          <input matInput formControlName="street">
          @if (form.get('street')?.hasError('required') && form.get('street')?.touched) {
            <mat-error>Street is required</mat-error>
          }
          @if (form.get('street')?.hasError('maxlength')) {
            <mat-error>Street must be at most 100 characters</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>House Number</mat-label>
          <input matInput formControlName="houseNumber" maxlength="10">
          @if (form.get('houseNumber')?.hasError('required') && form.get('houseNumber')?.touched) {
            <mat-error>House number is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Flat Number</mat-label>
          <input matInput formControlName="flatNumber" maxlength="10">
          @if (form.get('flatNumber')?.hasError('required') && form.get('flatNumber')?.touched) {
            <mat-error>Flat number is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>City</mat-label>
          <input matInput formControlName="city" maxlength="50">
          @if (form.get('city')?.hasError('required') && form.get('city')?.touched) {
            <mat-error>City is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Postal Code</mat-label>
          <input matInput formControlName="postalCode" maxlength="10">
          @if (form.get('postalCode')?.hasError('required') && form.get('postalCode')?.touched) {
            <mat-error>Postal code is required</mat-error>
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
  styles: [`
    .form-fields {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 360px;
    }
  `],
})
export class AddressFormDialogComponent {
  form: FormGroup;
  saving = false;

  constructor(
    public dialogRef: MatDialogRef<AddressFormDialogComponent>,
    private fb: FormBuilder,
    private addressService: AddressService,
    private notification: NotificationService,
  ) {
    this.form = this.fb.group({
      street: ['', [Validators.required, Validators.maxLength(100)]],
      houseNumber: ['', [Validators.required, Validators.maxLength(10)]],
      flatNumber: ['', [Validators.required, Validators.maxLength(10)]],
      city: ['', [Validators.required, Validators.maxLength(50)]],
      postalCode: ['', [Validators.required, Validators.maxLength(10)]],
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving = true;
    this.addressService.create(this.form.value).subscribe({
      next: () => {
        this.notification.success('Address created successfully');
        this.dialogRef.close(true);
      },
      error: () => { this.saving = false; },
    });
  }
}
