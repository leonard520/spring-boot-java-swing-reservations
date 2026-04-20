import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { RoomTypeService } from './room-type.service';
import { NotificationService } from '../../shared/services/notification.service';

@Component({
  selector: 'app-room-type-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Add Room Type</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="form-fields">
        <mat-form-field appearance="outline">
          <mat-label>Room Type Description</mat-label>
          <input matInput formControlName="description" maxlength="255">
          @if (form.get('description')?.hasError('required') && form.get('description')?.touched) {
            <mat-error>Description is required</mat-error>
          }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Multiplier</mat-label>
          <input matInput type="number" formControlName="multiplier" min="1" max="10">
          @if (form.get('multiplier')?.hasError('required') && form.get('multiplier')?.touched) {
            <mat-error>Multiplier is required</mat-error>
          }
          @if (form.get('multiplier')?.hasError('min') && form.get('multiplier')?.touched) {
            <mat-error>Multiplier must be between 1 and 10</mat-error>
          }
          @if (form.get('multiplier')?.hasError('max') && form.get('multiplier')?.touched) {
            <mat-error>Multiplier must be between 1 and 10</mat-error>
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
export class RoomTypeFormDialogComponent {
  form: FormGroup;
  saving = false;

  constructor(
    public dialogRef: MatDialogRef<RoomTypeFormDialogComponent>,
    private fb: FormBuilder, private service: RoomTypeService, private notification: NotificationService,
  ) {
    this.form = this.fb.group({
      description: ['', [Validators.required, Validators.maxLength(255)]],
      multiplier: [null, [Validators.required, Validators.min(1), Validators.max(10)]],
    });
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    this.service.create(this.form.value).subscribe({
      next: () => { this.notification.success('Room type created successfully'); this.dialogRef.close(true); },
      error: () => { this.saving = false; },
    });
  }
}
