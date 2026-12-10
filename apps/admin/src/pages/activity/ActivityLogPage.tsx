import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import {
  Button,
  Card,
  FilterBar,
  PageHeader,
  Pagination,
  SelectInput,
  StateCard,
  TextInput,
} from '../../design-system';
import { useAdmin } from '../../store/AdminContext';

const ACTION_TYPE_OPTIONS = [
  { value: 'all', label: 'All actions' },
  { value: 'moderation', label: 'Moderation' },
  { value: 'shop', label: 'Shop approvals' },
  { value: 'user', label: 'User accounts' },
  { value: 'settings', label: 'Workspace settings' },
];

const ORDER_OPTIONS = [
  { value: 'oldest', label: 'Oldest first' },
  { value: 'newest', label: 'Newest first' },
];

export default function ActivityLogPage() {
  const { activityLog } = useAdmin();
  const [search, setSearch] = useState('');
  const [actionType, setActionType] = useState('all');
  const [order, setOrder] = useState<'oldest' | 'newest'>('oldest');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activityLog
      .filter((entry) => {
        if (actionType !== 'all' && entry.type !== actionType) return false;
        if (
          q &&
          !`${entry.title} ${entry.subtitle} ${entry.admin}`.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) =>
        order === 'oldest' ? a.timestamp - b.timestamp : b.timestamp - a.timestamp,
      );
  }, [activityLog, search, actionType, order]);

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / pageSize));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [currentPage, totalPages]);

  const visibleEntries = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredEntries.slice(start, start + pageSize);
  }, [filteredEntries, currentPage, pageSize]);

  return (
    <div>
      <PageHeader
        title="Activity log"
        subtitle="A transparent record of moderation decisions, account actions, and workspace changes."
      />

      <FilterBar>
        <TextInput
          label="Search activity"
          placeholder="Search admin, action, or item..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <SelectInput
          label="Action type"
          value={actionType}
          onChange={(e) => setActionType(e.target.value)}
          options={ACTION_TYPE_OPTIONS}
        />
        <SelectInput
          label="Order"
          value={order}
          onChange={(e) => setOrder(e.target.value as 'oldest' | 'newest')}
          options={ORDER_OPTIONS}
        />
      </FilterBar>

      {filteredEntries.length === 0 ? (
        <StateCard
          eyebrow="Search · No results"
          title="No matching activity entries."
          description="Try a different keyword or clear the current filters."
          actionLabel="Clear filters"
          onAction={() => {
            setSearch('');
            setActionType('all');
          }}
        />
      ) : (
        <Card padding="lg" className="min-h-[540px] flex flex-col justify-between">
          <div>
            <div className="grid grid-cols-[1fr_120px_140px] gap-4 px-5 pb-3 text-small font-semibold text-secondary">
              <div>Activity</div>
              <div>Admin</div>
              <div>Time · Bangkok</div>
            </div>

            <ul className="space-y-3 mt-1">
              {visibleEntries.map((entry) => (
                <li
                  key={entry.id}
                  className="grid grid-cols-1 sm:grid-cols-[1fr_120px_140px] gap-2 sm:gap-4 items-center bg-surface-subtle rounded-2xl px-5 py-4"
                >
                  <div>
                    <div className="text-small sm:text-[0.9375rem] font-semibold text-text">
                      {entry.title}
                    </div>
                    <div className="text-small text-secondary mt-0.5">{entry.subtitle}</div>
                  </div>
                  <div className="text-small text-text">{entry.admin}</div>
                  <div className="text-small text-secondary tabular-nums">
                    {entry.timestampLabel}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 pt-4 border-t border-border-subtle space-y-4">
            <Pagination
              currentPage={currentPage}
              totalItems={filteredEntries.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              pageSizeOptions={[5, 10, 25]}
              onPageSizeChange={(nextSize) => {
                setPageSize(nextSize);
                setCurrentPage(1);
              }}
            />
            <p className="text-small text-secondary">
              Actions in this prototype are illustrative. No external accounts or businesses are
              changed.
            </p>
          </div>
        </Card>
      )}

      <div className="mt-6">
        <Button
          to="/settings"
          variant="secondary"
          size="md"
          leftIcon={<ArrowLeft size={16} aria-hidden="true" />}
        >
          Back to settings
        </Button>
      </div>
    </div>
  );
}
