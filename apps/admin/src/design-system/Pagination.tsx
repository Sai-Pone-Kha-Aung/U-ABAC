import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from './tokens';

export interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  pageSizeOptions?: number[];
  onPageSizeChange?: (pageSize: number) => void;
  compact?: boolean;
  className?: string;
}

function getVisiblePages(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  if (current <= 3) {
    return [1, 2, 3, 4, 'ellipsis', total];
  }
  if (current >= total - 2) {
    return [1, 'ellipsis', total - 3, total - 2, total - 1, total];
  }
  return [1, 'ellipsis', current - 1, current, current + 1, 'ellipsis', total];
}

export function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  pageSizeOptions,
  onPageSizeChange,
  compact = false,
  className,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, safePage * pageSize);
  const pages = getVisiblePages(safePage, totalPages);

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 text-small text-secondary',
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="tabular-nums">
          Showing <strong className="font-semibold text-text">{startItem}</strong>–
          <strong className="font-semibold text-text">{endItem}</strong> of{' '}
          <strong className="font-semibold text-text">{totalItems}</strong>
        </span>

        {!compact && pageSizeOptions && onPageSizeChange && (
          <label className="inline-flex items-center gap-2 text-xs sm:text-small">
            <span>Rows:</span>
            <select
              aria-label="Rows per page"
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="rounded-lg border border-border bg-surface px-2.5 py-1 text-small text-text font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          aria-label="Previous page"
          className={cn(
            'inline-flex items-center gap-1 min-h-9 px-2.5 rounded-xl border border-border bg-surface text-small font-medium text-text transition-colors cursor-pointer',
            'hover:bg-primary-soft hover:text-primary hover:border-primary/25',
            'disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-surface disabled:hover:text-text disabled:hover:border-border',
          )}
        >
          <ChevronLeft size={15} aria-hidden="true" />
          {!compact && <span className="hidden sm:inline">Previous</span>}
        </button>

        {pages.map((item, idx) =>
          item === 'ellipsis' ? (
            <span
              key={`ellipsis-${idx}`}
              aria-hidden="true"
              className="px-1.5 text-secondary select-none"
            >
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-current={item === safePage ? 'page' : undefined}
              className={cn(
                'inline-flex items-center justify-center min-w-9 min-h-9 px-2.5 rounded-xl text-small font-semibold tabular-nums transition-colors cursor-pointer',
                item === safePage
                  ? 'bg-primary text-surface shadow-control'
                  : 'bg-surface text-text border border-border hover:bg-primary-soft hover:text-primary hover:border-primary/25',
              )}
            >
              {item}
            </button>
          ),
        )}

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= totalPages}
          aria-label="Next page"
          className={cn(
            'inline-flex items-center gap-1 min-h-9 px-2.5 rounded-xl border border-border bg-surface text-small font-medium text-text transition-colors cursor-pointer',
            'hover:bg-primary-soft hover:text-primary hover:border-primary/25',
            'disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-surface disabled:hover:text-text disabled:hover:border-border',
          )}
        >
          {!compact && <span className="hidden sm:inline">Next</span>}
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
