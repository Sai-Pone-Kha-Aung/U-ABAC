import type { ReactNode } from 'react';
import { cn } from './tokens';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  className?: string;
  headerClassName?: string;
  render: (row: T, index: number) => ReactNode;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;
  footer?: ReactNode;
  emptyState?: ReactNode;
  highlightFirstRow?: boolean;
  className?: string;
  caption?: string;
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  footer,
  emptyState,
  highlightFirstRow = false,
  className,
  caption,
}: DataTableProps<T>) {
  if (data.length === 0 && emptyState) {
    return <>{emptyState}</>;
  }

  return (
    <div className={cn('admin-card overflow-hidden', className)}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          {caption && <caption className="visually-hidden">{caption}</caption>}
          <thead>
            <tr className="border-b border-border-subtle">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={cn(
                    'px-6 py-4 text-small font-semibold text-secondary whitespace-nowrap',
                    col.headerClassName,
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {data.map((row, idx) => (
              <tr
                key={rowKey(row)}
                className={cn(
                  'transition-colors motion-reduce:transition-none hover:bg-surface-subtle/90',
                  highlightFirstRow && idx === 0 && 'bg-surface-subtle',
                )}
              >
                {columns.map((col) => (
                  <td key={col.key} className={cn('px-6 py-4 align-middle', col.className)}>
                    {col.render(row, idx)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {footer && (
        <div className="px-6 py-4 border-t border-border-subtle text-small text-secondary">
          {footer}
        </div>
      )}
    </div>
  );
}
