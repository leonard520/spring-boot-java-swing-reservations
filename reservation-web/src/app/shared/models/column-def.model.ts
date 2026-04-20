export interface ColumnDef {
  key: string;
  header: string;
  sortable?: boolean;
  align?: 'left' | 'right' | 'center';
  type?: 'text' | 'date' | 'number';
  format?: (value: unknown) => string;
}
