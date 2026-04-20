import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { PaymentService } from './payment.service';
import { PaymentMethodService } from '../payment-method/payment-method.service';
import { PaymentMethod } from '../payment-method/payment-method.model';
import { NotificationService } from '../../shared/services/notification.service';

@Component({
  selector: 'app-payment-form-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatDatepickerModule, MatNativeDateModule,
  ],
  template: `
    <h2 mat-dialog-title>Add Payment</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="form-fields">
        <mat-form-field appearance="outline">
          <mat-label>Payment Method</mat-label>
          <mat-select formControlName="paymentMethodId">
            @for (pm of paymentMethods; track pm.id) {
              <mat-option [value]="pm.id">{{ pm.name }}</mat-option>
            }
          </mat-select>
          @if (form.get('paymentMethodId')?.hasError('required') && form.get('paymentMethodId')?.touched) {
            <mat-error>Payment method is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Value</mat-label>
          <input matInput type="number" formControlName="value">
          @if (form.get('value')?.hasError('required') && form.get('value')?.touched) {
            <mat-error>Value is required</mat-error>
          }
          @if (form.get('value')?.hasError('min') && form.get('value')?.touched) {
            <mat-error>Value must be greater than 0</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Date of Payment</mat-label>
          <input matInput [matDatepicker]="picker" formControlName="dateOfPayment">
          <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
          <mat-datepicker #picker></mat-datepicker>
          @if (form.get('dateOfPayment')?.hasError('required') && form.get('dateOfPayment')?.touched) {
            <mat-error>Date of payment is required</mat-error>
          }
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close()">Cancel</button>
      <button mat-flat-button color="primary" (click)="save()" [disabled]="saving">{{ saving ? 'Saving...' : 'Save' }}</button>
    </mat-dialog-actions>
  `,
  styles: [`.form-fields { display: flex; flex-direction: column; gap: 4px; min-width: 360px; }`],
})
export class PaymentFormDialogComponent implements OnInit {
  form: FormGroup;
  paymentMethods: PaymentMethod[] = [];
  saving = false;

  constructor(
    public dialogRef: MatDialogRef<PaymentFormDialogComponent>,
    private fb: FormBuilder,
    private paymentService: PaymentService,
    private paymentMethodService: PaymentMethodService,
    private notification: NotificationService,
  ) {
    this.form = this.fb.group({
      paymentMethodId: [null, Validators.required],
      value: [null, [Validators.required, Validators.min(1)]],
      dateOfPayment: [null, Validators.required],
    });
  }

  ngOnInit(): void {
    this.paymentMethodService.findAll().subscribe(d => this.paymentMethods = d);
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    const val = this.form.value;
    const request = {
      paymentMethodId: val.paymentMethodId,
      value: val.value,
      dateOfPayment: this.formatDate(val.dateOfPayment),
    };
    this.paymentService.create(request).subscribe({
      next: () => { this.notification.success('Payment created successfully'); this.dialogRef.close(true); },
      error: () => { this.saving = false; },
    });
  }

  private formatDate(date: Date): string {
    return date.toISOString().substring(0, 10);
  }
}
