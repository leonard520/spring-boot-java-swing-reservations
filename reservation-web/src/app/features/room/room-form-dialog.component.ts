import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { RoomService } from './room.service';
import { RoomStatusService } from '../room-status/room-status.service';
import { RoomStatus, formatRoomStatus } from '../room-status/room-status.model';
import { NotificationService } from '../../shared/services/notification.service';

@Component({
  selector: 'app-room-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Add Room</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="form-fields">
        <mat-form-field appearance="outline">
          <mat-label>Room Status</mat-label>
          <mat-select formControlName="roomStatusId">
            @for (rs of roomStatuses; track rs.id) {
              <mat-option [value]="rs.id">{{ formatRS(rs) }}</mat-option>
            }
          </mat-select>
          @if (form.get('roomStatusId')?.hasError('required') && form.get('roomStatusId')?.touched) {
            <mat-error>Room status is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Number of People</mat-label>
          <input matInput type="number" formControlName="numberOfPeople" min="1" max="5">
          @if (form.get('numberOfPeople')?.hasError('required') && form.get('numberOfPeople')?.touched) {
            <mat-error>Number of people is required</mat-error>
          }
          @if ((form.get('numberOfPeople')?.hasError('min') || form.get('numberOfPeople')?.hasError('max')) && form.get('numberOfPeople')?.touched) {
            <mat-error>Number of people must be between 1 and 5</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Description</mat-label>
          <input matInput formControlName="description" maxlength="255">
          @if (form.get('description')?.hasError('required') && form.get('description')?.touched) {
            <mat-error>Description is required</mat-error>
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
export class RoomFormDialogComponent implements OnInit {
  form: FormGroup;
  roomStatuses: RoomStatus[] = [];
  saving = false;

  constructor(
    public dialogRef: MatDialogRef<RoomFormDialogComponent>,
    private fb: FormBuilder, private roomService: RoomService,
    private roomStatusService: RoomStatusService, private notification: NotificationService,
  ) {
    this.form = this.fb.group({
      roomStatusId: [null, Validators.required],
      numberOfPeople: [null, [Validators.required, Validators.min(1), Validators.max(5)]],
      description: ['', [Validators.required, Validators.maxLength(255)]],
    });
  }

  ngOnInit(): void {
    this.roomStatusService.findAll().subscribe(d => this.roomStatuses = d);
  }

  formatRS(rs: RoomStatus): string { return formatRoomStatus(rs); }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    this.roomService.create(this.form.value).subscribe({
      next: () => { this.notification.success('Room created successfully'); this.dialogRef.close(true); },
      error: () => { this.saving = false; },
    });
  }
}
