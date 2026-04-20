import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { RoomReservationService } from './room-reservation.service';
import { ReservationService } from '../reservation/reservation.service';
import { Reservation } from '../reservation/reservation.model';
import { RoomService } from '../room/room.service';
import { Room } from '../room/room.model';
import { NotificationService } from '../../shared/services/notification.service';

@Component({
  selector: 'app-room-reservation-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Add Room Reservation</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="form-fields">
        <mat-form-field appearance="outline">
          <mat-label>Reservation</mat-label>
          <mat-select formControlName="reservationId">
            @for (r of reservations; track r.id) {
              <mat-option [value]="r.id">{{ r.client.name }} {{ r.client.surname }} ({{ r.fromDate }} — {{ r.toDate }})</mat-option>
            }
          </mat-select>
          @if (form.get('reservationId')?.hasError('required') && form.get('reservationId')?.touched) {
            <mat-error>Reservation is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Room</mat-label>
          <mat-select formControlName="roomId">
            @for (r of rooms; track r.id) {
              <mat-option [value]="r.id">{{ r.description }}</mat-option>
            }
          </mat-select>
          @if (form.get('roomId')?.hasError('required') && form.get('roomId')?.touched) {
            <mat-error>Room is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Room Price</mat-label>
          <input matInput type="number" formControlName="roomPrice">
          @if (form.get('roomPrice')?.hasError('required') && form.get('roomPrice')?.touched) {
            <mat-error>Room price is required</mat-error>
          }
          @if (form.get('roomPrice')?.hasError('min') && form.get('roomPrice')?.touched) {
            <mat-error>Room price must be greater than 0</mat-error>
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
export class RoomReservationFormDialogComponent implements OnInit {
  form: FormGroup;
  reservations: Reservation[] = [];
  rooms: Room[] = [];
  saving = false;

  constructor(
    public dialogRef: MatDialogRef<RoomReservationFormDialogComponent>,
    private fb: FormBuilder,
    private service: RoomReservationService,
    private reservationService: ReservationService,
    private roomService: RoomService,
    private notification: NotificationService,
  ) {
    this.form = this.fb.group({
      reservationId: [null, Validators.required],
      roomId: [null, Validators.required],
      roomPrice: [null, [Validators.required, Validators.min(1)]],
    });
  }

  ngOnInit(): void {
    this.reservationService.findAll().subscribe(d => this.reservations = d);
    this.roomService.findAll().subscribe(d => this.rooms = d);
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    this.service.create(this.form.value).subscribe({
      next: () => { this.notification.success('Room reservation created successfully'); this.dialogRef.close(true); },
      error: () => { this.saving = false; },
    });
  }
}
