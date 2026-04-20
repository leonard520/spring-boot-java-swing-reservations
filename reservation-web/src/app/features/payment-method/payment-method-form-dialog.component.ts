import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { PaymentMethodService } from './payment-method.service';
import { NotificationService } from '../../shared/services/notification.service';

@Component({
  selector: 'app-payment-method-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Add Payment Method</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="form-fields">
        <mat-form-field appearance="outline">
          <mat-label>Payment Method</mat-label>
          <input matInput formControlName="name" maxlength="50">
          @if (form.get('name')?.hasError('required') && form.get('name')?.touched) {
            <mat-error>Payment method name is required</mat-error>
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
export class PaymentMethodFormDialogComponent {
  form: FormGroup;
  saving = false;

  constructor(
    public dialogRef: MatDialogRef<PaymentMethodFormDialogComponent>,
    private fb: FormBuilder, private service: PaymentMethodService, private notification: NotificationService,
  ) {
    this.form = this.fb.group({ name: ['', [Validators.required, Validators.maxLength(50)]] });
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    this.service.create(this.form.value).subscribe({
      next: () => { this.notification.success('Payment method created successfully'); this.dialogRef.close(true); },
      error: () => { this.saving = false; },
    });
  }
}
