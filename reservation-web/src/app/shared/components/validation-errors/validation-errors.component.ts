import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';

@Component({
  selector: 'app-validation-errors',
  standalone: true,
  imports: [CommonModule, MatFormFieldModule],
  template: `
    @if (control && control.invalid && control.touched) {
      @if (control.hasError('required')) {
        <mat-error>{{ fieldName }} is required</mat-error>
      }
      @if (control.hasError('minlength')) {
        <mat-error>{{ fieldName }} must be at least {{ control.getError('minlength').requiredLength }} characters</mat-error>
      }
      @if (control.hasError('maxlength')) {
        <mat-error>{{ fieldName }} must be at most {{ control.getError('maxlength').requiredLength }} characters</mat-error>
      }
      @if (control.hasError('min')) {
        <mat-error>{{ fieldName }} must be at least {{ control.getError('min').min }}</mat-error>
      }
      @if (control.hasError('max')) {
        <mat-error>{{ fieldName }} must be at most {{ control.getError('max').max }}</mat-error>
      }
      @if (control.hasError('exactLength')) {
        <mat-error>{{ control.getError('exactLength') }}</mat-error>
      }
      @if (control.hasError('dateRange')) {
        <mat-error>{{ control.getError('dateRange') }}</mat-error>
      }
      @if (control.hasError('custom')) {
        <mat-error>{{ control.getError('custom') }}</mat-error>
      }
    }
  `,
})
export class ValidationErrorsComponent {
  @Input() control: AbstractControl | null = null;
  @Input() fieldName = 'Field';
}
