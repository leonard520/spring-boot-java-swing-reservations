import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { ReservationStatusService } from './reservation-status.service';
import { NotificationService } from '../../shared/services/notification.service';

@Component({
  selector: 'app-reservation-status-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Add Reservation Status</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="form-fields">
        <mat-form-field appearance="outline">
          <mat-label>Reservation Status</mat-label>
          <input matInput formControlName="status">
          @if (form.get('status')?.hasError('required') && form.get('status')?.touched) {
            <mat-error>Reservation status is required</mat-error>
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
export class ReservationStatusFormDialogComponent {
  form: FormGroup;
  saving = false;

  constructor(
    public dialogRef: MatDialogRef<ReservationStatusFormDialogComponent>,
    private fb: FormBuilder,
    private service: ReservationStatusService,
    private notification: NotificationService,
  ) {
    this.form = this.fb.group({ status: ['', Validators.required] });
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    this.service.create(this.form.value).subscribe({
      next: () => { this.notification.success('Reservation status created successfully'); this.dialogRef.close(true); },
      error: () => { this.saving = false; },
    });
  }
}
