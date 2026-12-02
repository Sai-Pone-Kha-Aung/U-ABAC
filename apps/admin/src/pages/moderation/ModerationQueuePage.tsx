import { useMemo, useState } from 'react';
import {
  Badge,
  Button,
  CalloutBanner,
  DataTable,
  FilterBar,
  PageHeader,
  SelectInput,
  StateCard,
  TextInput,
  type DataTableColumn,
} from '../../design-system';
import type { ReportedPost } from '../../data/mockAdminData';
import { useAdmin } from '../../store/AdminContext';

const REASON_OPTIONS = [
  { value: 'all', label: 'All reasons' },
  { value: 'Spam', label: 'Spam' },
  { value: 'Misleading info', label: 'Misleading info' },
  { value: 'Privacy concern', label: 'Privacy concern' },
  { value: 'Duplicate post', label: 'Duplicate post' },
  { value: 'Abusive language', label: 'Abusive language' },
];

const SORT_OPTIONS = [
  { value: 'oldest', label: 'Oldest first' },
  { value: 'newest', label: 'Newest first' },
];

export default function ModerationQueuePage() {
  const { reports, pendingReportsCount } = useAdmin();
  const [search, setSearch] = useState('');
  const [reason, setReason] = useState('all');
  const [sort, setSort] = useState<'oldest' | 'newest'>('oldest');

  const filteredReports = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports
      .filter((r) => {
        if (reason !== 'all' && r.reason !== reason) return false;
        if (
          q &&
          !`${r.title} ${r.placeName} ${r.reportedBy} ${r.reason}`
            .toLowerCase()
            .includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) =>
        sort === 'oldest'
          ? a.submittedTimestamp - b.submittedTimestamp
          : b.submittedTimestamp - a.submittedTimestamp,
      );
  }, [reports, search, reason, sort]);

  const hasActiveFilters = search.trim() !== '' || reason !== 'all';

  const columns: DataTableColumn<ReportedPost>[] = [
    {
      key: 'post',
      header: 'Post / place',
      render: (row) => (
        <div>
          <div className="text-small sm:text-[0.9375rem] font-semibold text-text">
            {row.title}
          </div>
          <div className="text-small text-secondary mt-0.5">
            {row.placeName} · Reported by {row.reportedBy}
          </div>
        </div>
      ),
    },
    {
      key: 'reason',
      header: 'Report reason',
      className: 'text-small text-text whitespace-nowrap',
      render: (row) => row.reason,
    },
    {
      key: 'status',
      header: 'Status',
      className: 'whitespace-nowrap',
      render: (row) => (
        <Badge
          tone={
            row.status === 'Needs review'
              ? 'primary'
              : row.status === 'Removed'
                ? 'danger'
                : 'positive'
          }
        >
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      className: 'whitespace-nowrap',
      render: (row) => (
        <Button
          to={`/moderation/${row.id}`}
          variant="secondary"
          size="md"
          className="min-w-[176px]"
        >
          Review report
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Moderation queue"
        subtitle="Review reported experiences fairly. Decisions are recorded in the activity log."
      />

      <FilterBar>
        <TextInput
          label="Search reports"
          placeholder="Search posts or places..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <SelectInput
          label="Reason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          options={REASON_OPTIONS}
        />
        <SelectInput
          label="Sort by"
          value={sort}
          onChange={(e) => setSort(e.target.value as 'oldest' | 'newest')}
          options={SORT_OPTIONS}
        />
      </FilterBar>

      <CalloutBanner
        className="mb-5"
        title={`All reports · ${filteredReports.length}`}
        rightContent={
          <>
            <span className="font-bold text-primary tabular-nums">
              {pendingReportsCount}
            </span>
            <span className="text-secondary">awaiting a decision</span>
          </>
        }
      />

      <DataTable
        caption="Reported posts moderation queue"
        columns={columns}
        data={filteredReports}
        rowKey={(row) => row.id}
        highlightFirstRow
        footer={`Showing ${filteredReports.length} reports · Example data`}
        emptyState={
          hasActiveFilters ? (
            <StateCard
              eyebrow="Search · No results"
              title="No matching reports."
              description="Try a different keyword, place name, or clear the current filters."
              actionLabel="Clear filters"
              onAction={() => {
                setSearch('');
                setReason('all');
              }}
            />
          ) : (
            <StateCard
              eyebrow="Moderation · Empty"
              title="You’re all caught up."
              description="No reports are waiting for review. New reports will appear here."
              actionLabel="Back to overview"
              actionTo="/"
            />
          )
        }
      />
    </div>
  );
}
