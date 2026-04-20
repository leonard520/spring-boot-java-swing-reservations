import { Component, Input, Output, EventEmitter, ViewChild, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ColumnDef } from '../../models/column-def.model';

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="table-container">
      @if (loading) {
        <div class="loading-overlay">
          <mat-spinner diameter="48"></mat-spinner>
        </div>
      }

      @if (!loading && dataSource.data.length === 0) {
        <div class="empty-state">
          <mat-icon>inbox</mat-icon>
          <p>No {{ entityName }} found.</p>
        </div>
      }

      @if (dataSource.data.length > 0 || loading) {
        <div class="mat-elevation-z2">
          <table mat-table [dataSource]="dataSource" matSort>
            @for (col of columns; track col.key) {
              <ng-container [matColumnDef]="col.key">
                <th mat-header-cell *matHeaderCellDef
                    [mat-sort-header]="col.sortable !== false ? col.key : ''"
                    [disabled]="col.sortable === false"
                    [class.text-right]="col.align === 'right'">
                  {{ col.header }}
                </th>
                <td mat-cell *matCellDef="let row"
                    [class.text-right]="col.align === 'right'">
                  @if (col.format) {
                    {{ col.format(resolveNestedValue(row, col.key)) }}
                  } @else if (col.type === 'date') {
                    {{ resolveNestedValue(row, col.key) | date:'dd-MM-yyyy' }}
                  } @else {
                    {{ resolveNestedValue(row, col.key) }}
                  }
                </td>
              </ng-container>
            }

            @if (showActions) {
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef></th>
                <td mat-cell *matCellDef="let row" class="actions-cell">
                  <button mat-icon-button color="warn"
                          (click)="onDelete.emit(row); $event.stopPropagation()"
                          aria-label="Delete">
                    <mat-icon>delete</mat-icon>
                  </button>
                </td>
              </ng-container>
            }

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns"
                [class.selected]="row === selectedRow"
                (click)="selectRow(row)"></tr>
          </table>

          @if (showPagination && dataSource.data.length > pageSize) {
            <mat-paginator [pageSize]="pageSize"
                           [pageSizeOptions]="[10, 20, 50]"
                           showFirstLastButtons>
            </mat-paginator>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .table-container {
      width: 100%;
      overflow-x: auto;
    }
    table {
      width: 100%;
    }
    .loading-overlay {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 48px 0;
    }
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 48px 0;
      color: rgba(0, 0, 0, 0.54);
    }
    .empty-state mat-icon {
      font-size: 48px;
      height: 48px;
      width: 48px;
      margin-bottom: 16px;
    }
    .text-right {
      text-align: right !important;
    }
    .actions-cell {
      width: 48px;
      text-align: center;
    }
    tr.selected {
      background-color: rgba(63, 81, 181, 0.08);
    }
    tr.mat-mdc-row:hover {
      background-color: rgba(0, 0, 0, 0.04);
      cursor: pointer;
    }
  `],
})
export class DataTableComponent<T> implements OnChanges {
  @Input() columns: ColumnDef[] = [];
  @Input() data: T[] = [];
  @Input() loading = false;
  @Input() entityName = 'items';
  @Input() showActions = true;
  @Input() showPagination = true;
  @Input() pageSize = 20;

  @Output() onDelete = new EventEmitter<T>();

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  dataSource = new MatTableDataSource<T>();
  selectedRow: T | null = null;

  get displayedColumns(): string[] {
    const cols = this.columns.map(c => c.key);
    if (this.showActions) {
      cols.push('actions');
    }
    return cols;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']) {
      this.dataSource.data = this.data;
      this.selectedRow = null;
    }
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
    }
    this.dataSource.sortingDataAccessor = (item: T, property: string) => {
      return this.resolveNestedValue(item, property);
    };
  }

  selectRow(row: T): void {
    this.selectedRow = this.selectedRow === row ? null : row;
  }

  resolveNestedValue(obj: unknown, path: string): string | number {
    const value = path.split('.').reduce((o: unknown, key: string) => {
      if (o && typeof o === 'object') {
        return (o as Record<string, unknown>)[key];
      }
      return undefined;
    }, obj);
    return (value as string | number) ?? '';
  }
}
