import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { RateService } from './rate.service';
import { RoomService } from '../room/room.service';
import { Room } from '../room/room.model';
import { RoomTypeService } from '../room-type/room-type.service';
import { RoomType } from '../room-type/room-type.model';
import { NotificationService } from '../../shared/services/notification.service';

@Component({
  selector: 'app-rate-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Add Rate</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="form-fields">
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
          <mat-label>Room Type</mat-label>
          <mat-select formControlName="roomTypeId">
            @for (rt of roomTypes; track rt.id) {
              <mat-option [value]="rt.id">{{ rt.description }}</mat-option>
            }
          </mat-select>
          @if (form.get('roomTypeId')?.hasError('required') && form.get('roomTypeId')?.touched) {
            <mat-error>Room type is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Basic Rate</mat-label>
          <input matInput type="number" formControlName="defaultRate">
          @if (form.get('defaultRate')?.hasError('required') && form.get('defaultRate')?.touched) {
            <mat-error>Basic rate is required</mat-error>
          }
          @if (form.get('defaultRate')?.hasError('min') && form.get('defaultRate')?.touched) {
            <mat-error>Basic rate must be greater than 0</mat-error>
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
export class RateFormDialogComponent implements OnInit {
  form: FormGroup;
  rooms: Room[] = [];
  roomTypes: RoomType[] = [];
  saving = false;

  constructor(
    public dialogRef: MatDialogRef<RateFormDialogComponent>,
    private fb: FormBuilder, private rateService: RateService,
    private roomService: RoomService, private roomTypeService: RoomTypeService,
    private notification: NotificationService,
  ) {
    this.form = this.fb.group({
      roomId: [null, Validators.required],
      roomTypeId: [null, Validators.required],
      defaultRate: [null, [Validators.required, Validators.min(1)]],
    });
  }

  ngOnInit(): void {
    this.roomService.findAll().subscribe(d => this.rooms = d);
    this.roomTypeService.findAll().subscribe(d => this.roomTypes = d);
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    this.rateService.create(this.form.value).subscribe({
      next: () => { this.notification.success('Rate created successfully'); this.dialogRef.close(true); },
      error: () => { this.saving = false; },
    });
  }
}
