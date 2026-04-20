import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { ReservationService } from './reservation.service';
import { ReservationStatusService } from '../reservation-status/reservation-status.service';
import { ReservationStatus } from '../reservation-status/reservation-status.model';
import { PaymentService } from '../payment/payment.service';
import { Payment } from '../payment/payment.model';
import { ClientService } from '../client/client.service';
import { Client } from '../client/client.model';
import { NotificationService } from '../../shared/services/notification.service';

function dateRangeValidator(control: AbstractControl): ValidationErrors | null {
  const from = control.get('fromDate')?.value;
  const to = control.get('toDate')?.value;
  if (from && to && from >= to) {
    return { dateRangeInvalid: true };
  }
  return null;
}

@Component({
  selector: 'app-reservation-form-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatDatepickerModule, MatNativeDateModule,
  ],
  template: `
    <h2 mat-dialog-title>Add Reservation</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="form-fields">
        <mat-form-field appearance="outline">
          <mat-label>Reservation Status</mat-label>
          <mat-select formControlName="reservationStatusId">
            @for (s of statuses; track s.id) {
              <mat-option [value]="s.id">{{ s.status }}</mat-option>
            }
          </mat-select>
          @if (form.get('reservationStatusId')?.hasError('required') && form.get('reservationStatusId')?.touched) {
            <mat-error>Reservation status is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Payment</mat-label>
          <mat-select formControlName="paymentId">
            @for (p of payments; track p.id) {
              <mat-option [value]="p.id">{{ p.paymentMethod.name }}</mat-option>
            }
          </mat-select>
          @if (form.get('paymentId')?.hasError('required') && form.get('paymentId')?.touched) {
            <mat-error>Payment is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Client</mat-label>
          <mat-select formControlName="clientId">
            @for (c of clients; track c.id) {
              <mat-option [value]="c.id">{{ c.name }} {{ c.surname }}</mat-option>
            }
          </mat-select>
          @if (form.get('clientId')?.hasError('required') && form.get('clientId')?.touched) {
            <mat-error>Client is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>From Date</mat-label>
          <input matInput [matDatepicker]="fromPicker" formControlName="fromDate">
          <mat-datepicker-toggle matIconSuffix [for]="fromPicker"></mat-datepicker-toggle>
          <mat-datepicker #fromPicker></mat-datepicker>
          @if (form.get('fromDate')?.hasError('required') && form.get('fromDate')?.touched) {
            <mat-error>From date is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>To Date</mat-label>
          <input matInput [matDatepicker]="toPicker" formControlName="toDate">
          <mat-datepicker-toggle matIconSuffix [for]="toPicker"></mat-datepicker-toggle>
          <mat-datepicker #toPicker></mat-datepicker>
          @if (form.get('toDate')?.hasError('required') && form.get('toDate')?.touched) {
            <mat-error>To date is required</mat-error>
          }
          @if (form.hasError('dateRangeInvalid') && form.get('toDate')?.touched && form.get('fromDate')?.touched) {
            <mat-error>To date must be after from date</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Amount</mat-label>
          <input matInput type="number" formControlName="amount">
          @if (form.get('amount')?.hasError('required') && form.get('amount')?.touched) {
            <mat-error>Amount is required</mat-error>
          }
          @if (form.get('amount')?.hasError('min') && form.get('amount')?.touched) {
            <mat-error>Amount must be greater than 0</mat-error>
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
export class ReservationFormDialogComponent implements OnInit {
  form: FormGroup;
  statuses: ReservationStatus[] = [];
  payments: Payment[] = [];
  clients: Client[] = [];
  saving = false;

  constructor(
    public dialogRef: MatDialogRef<ReservationFormDialogComponent>,
    private fb: FormBuilder,
    private reservationService: ReservationService,
    private statusService: ReservationStatusService,
    private paymentService: PaymentService,
    private clientService: ClientService,
    private notification: NotificationService,
  ) {
    this.form = this.fb.group({
      reservationStatusId: [null, Validators.required],
      paymentId: [null, Validators.required],
      clientId: [null, Validators.required],
      fromDate: [null, Validators.required],
      toDate: [null, Validators.required],
      amount: [null, [Validators.required, Validators.min(1)]],
    }, { validators: dateRangeValidator });
  }

  ngOnInit(): void {
    this.statusService.findAll().subscribe(d => this.statuses = d);
    this.paymentService.findAll().subscribe(d => this.payments = d);
    this.clientService.findAll().subscribe(d => this.clients = d);
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    const v = this.form.value;
    const request = {
      reservationStatusId: v.reservationStatusId,
      paymentId: v.paymentId,
      clientId: v.clientId,
      fromDate: this.formatDate(v.fromDate),
      toDate: this.formatDate(v.toDate),
      amount: v.amount,
    };
    this.reservationService.create(request).subscribe({
      next: () => { this.notification.success('Reservation created successfully'); this.dialogRef.close(true); },
      error: () => { this.saving = false; },
    });
  }

  private formatDate(date: Date): string {
    return date.toISOString().substring(0, 10);
  }
}
