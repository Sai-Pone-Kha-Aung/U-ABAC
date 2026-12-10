import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Pagination } from './Pagination';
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
  paginated?: boolean;
  defaultPageSize?: number;
  pageSizeOptions?: number[];
  className?: string;
  caption?: string;
}

const DEFAULT_PAGE_SIZE_OPTIONS = [5, 10, 25];

export function DataTable<T>({
  columns,
  data,
  rowKey,
  footer,
  emptyState,
  highlightFirstRow = false,
  paginated = true,
  defaultPageSize = 5,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  className,
  caption,
}: DataTableProps<T>) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const totalPages = Math.max(1, Math.ceil(data.length / pageSize));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [currentPage, totalPages]);

  const visibleRows = useMemo(() => {
    if (!paginated) return data;
    const start = (currentPage - 1) * pageSize;
    return data.slice(start, start + pageSize);
  }, [data, paginated, currentPage, pageSize]);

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
            {visibleRows.map((row, idx) => (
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

      {paginated && (
        <div className="px-6 py-4 border-t border-border-subtle bg-surface-subtle/40">
          <Pagination
            currentPage={currentPage}
            totalItems={data.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            pageSizeOptions={pageSizeOptions}
            onPageSizeChange={(nextSize) => {
              setPageSize(nextSize);
              setCurrentPage(1);
            }}
          />
        </div>
      )}

      {footer && (
        <div className="px-6 py-3.5 border-t border-border-subtle text-xs sm:text-small text-secondary">
          {footer}
        </div>
      )}
    </div>
  );
}
