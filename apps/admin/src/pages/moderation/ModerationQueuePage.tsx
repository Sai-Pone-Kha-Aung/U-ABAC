import { useMemo, useState } from 'react';
import { FileText, Image as ImageIcon, Layers, Play, Video } from 'lucide-react';
import {
  Badge,
  Button,
  CalloutBanner,
  DataTable,
  PageHeader,
  SelectInput,
  StatCard,
  StateCard,
  TextInput,
  cn,
  type DataTableColumn,
} from '../../design-system';
import type { ContentType, ReportedPost } from '../../data/mockAdminData';
import { useAdmin } from '../../store/AdminContext';
import { ContentTypeBadge } from './components/ContentTypeBadge';

const REASON_OPTIONS = [
  { value: 'all', label: 'All reasons' },
  { value: 'Spam', label: 'Spam' },
  { value: 'Misleading info', label: 'Misleading info' },
  { value: 'Privacy concern', label: 'Privacy concern' },
  { value: 'Duplicate post', label: 'Duplicate post' },
  { value: 'Abusive language', label: 'Abusive language' },
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'Needs review', label: 'Needs review' },
  { value: 'Escalated', label: 'Escalated' },
  { value: 'Removed', label: 'Removed' },
  { value: 'Kept', label: 'Kept' },
];

const SORT_OPTIONS = [
  { value: 'priority', label: 'High priority first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'newest', label: 'Newest first' },
];

type ContentTab = 'all' | ContentType;

export default function ModerationQueuePage() {
  const { reports, pendingReportsCount } = useAdmin();
  const [activeTab, setActiveTab] = useState<ContentTab>('all');
  const [search, setSearch] = useState('');
  const [reason, setReason] = useState('all');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState<'priority' | 'oldest' | 'newest'>('oldest');

  const isPending = (r: ReportedPost) =>
    r.status === 'Needs review' || r.status === 'Escalated';

  const pendingCounts = useMemo(
    () => ({
      post: reports.filter((r) => r.contentType === 'post' && isPending(r)).length,
      photo: reports.filter((r) => r.contentType === 'photo' && isPending(r)).length,
      video: reports.filter((r) => r.contentType === 'video' && isPending(r)).length,
    }),
    [reports],
  );

  const tabTotals = useMemo(
    () => ({
      all: reports.length,
      post: reports.filter((r) => r.contentType === 'post').length,
      photo: reports.filter((r) => r.contentType === 'photo').length,
      video: reports.filter((r) => r.contentType === 'video').length,
    }),
    [reports],
  );

  const filteredReports = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports
      .filter((r) => {
        if (activeTab !== 'all' && r.contentType !== activeTab) return false;
        if (reason !== 'all' && r.reason !== reason) return false;
        if (status !== 'all' && r.status !== status) return false;
        if (
          q &&
          !`${r.title} ${r.placeName} ${r.reportedBy} ${r.reason} ${r.contentType}`
            .toLowerCase()
            .includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sort === 'priority') {
          if (a.priority !== b.priority) return a.priority === 'High' ? -1 : 1;
          return a.submittedTimestamp - b.submittedTimestamp;
        }
        return sort === 'oldest'
          ? a.submittedTimestamp - b.submittedTimestamp
          : b.submittedTimestamp - a.submittedTimestamp;
      });
  }, [reports, activeTab, search, reason, status, sort]);

  const hasActiveFilters =
    activeTab !== 'all' || search.trim() !== '' || reason !== 'all' || status !== 'all';

  const tabs: Array<{
    key: ContentTab;
    label: string;
    count: number;
    Icon: typeof Layers;
  }> = [
    { key: 'all', label: 'All content', count: tabTotals.all, Icon: Layers },
    { key: 'post', label: 'Posts', count: tabTotals.post, Icon: FileText },
    { key: 'photo', label: 'Photos', count: tabTotals.photo, Icon: ImageIcon },
    { key: 'video', label: 'Videos', count: tabTotals.video, Icon: Video },
  ];

  const columns: DataTableColumn<ReportedPost>[] = [
    {
      key: 'content',
      header: 'Content / place',
      render: (row) => (
        <div className="flex items-center gap-3.5 min-w-[260px]">
          {/* Media preview thumbnail */}
          <div className="relative w-16 h-12 rounded-xl overflow-hidden shrink-0 border border-border-subtle bg-canvas">
            <img
              src={row.photoUrl}
              alt=""
              aria-hidden="true"
              className={cn(
                'w-full h-full object-cover block',
                row.sensitiveMedia && 'blur-xs scale-105',
              )}
            />
            {row.contentType === 'video' && (
              <span className="absolute inset-0 flex items-center justify-center bg-text/35 text-surface">
                <Play size={14} className="fill-surface" aria-hidden="true" />
              </span>
            )}
            {row.contentType === 'video' && row.videoDurationLabel && (
              <span className="absolute bottom-0.5 right-0.5 rounded bg-text/80 px-1 py-0.5 text-[10px] font-semibold text-surface leading-none tabular-nums">
                {row.videoDurationLabel}
              </span>
            )}
            {row.contentType === 'photo' && row.mediaUrls.length > 1 && (
              <span className="absolute bottom-0.5 right-0.5 rounded bg-text/80 px-1.5 py-0.5 text-[10px] font-semibold text-surface leading-none tabular-nums">
                {row.mediaUrls.length}
              </span>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-small sm:text-[0.9375rem] font-semibold text-text truncate">
                {row.title}
              </span>
              <ContentTypeBadge type={row.contentType} />
              {row.priority === 'High' && (
                <Badge tone="danger" className="px-2 py-0.5 text-[11px]">
                  High priority
                </Badge>
              )}
            </div>
            <div className="text-xs sm:text-small text-secondary mt-0.5 truncate">
              {row.placeName} · Reported by {row.reportedBy}
              {row.flaggedAtLabel ? ` · Flagged at ${row.flaggedAtLabel}` : ''}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'reason',
      header: 'Report reason',
      className: 'text-small text-text whitespace-nowrap',
      render: (row) => (
        <div>
          <div>{row.reason}</div>
          <div className="text-xs text-secondary mt-0.5">
            {row.reportCount} {row.reportCount === 1 ? 'report' : 'reports'}
          </div>
        </div>
      ),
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
              : row.status === 'Escalated'
                ? 'warning'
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
          className="min-w-[152px]"
        >
          Review {row.contentType}
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Content moderation queue"
        subtitle="Review reported posts, photos, and videos fairly. All decisions are recorded in the activity log."
      />

      {/* Pending breakdown by content type */}
      <section
        aria-label="Pending reports by content type"
        className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6"
      >
        <StatCard value={pendingCounts.post} label="Pending posts" />
        <StatCard value={pendingCounts.photo} label="Pending photos" />
        <StatCard value={pendingCounts.video} label="Pending videos" />
      </section>

      {/* Content type tabs */}
      <div
        role="tablist"
        aria-label="Filter queue by content type"
        className="flex flex-wrap items-center gap-2.5 mb-5"
      >
        {tabs.map(({ key, label, count, Icon }) => {
          const isSelected = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(key)}
              className={cn(
                'inline-flex items-center gap-2 min-h-11 px-4 py-2 rounded-full text-small font-semibold transition-colors cursor-pointer border',
                isSelected
                  ? 'bg-primary text-surface border-primary'
                  : 'bg-surface text-text border-border hover:bg-surface-subtle',
              )}
            >
              <Icon size={15} aria-hidden="true" />
              <span>{label}</span>
              <span
                className={cn(
                  'tabular-nums text-xs px-1.5 py-0.5 rounded-full',
                  isSelected
                    ? 'bg-surface/20 text-surface'
                    : 'bg-surface-muted text-secondary',
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <TextInput
          label="Search reports"
          placeholder="Search title, place, or reporter..."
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
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          options={STATUS_OPTIONS}
        />
        <SelectInput
          label="Sort by"
          value={sort}
          onChange={(e) =>
            setSort(e.target.value as 'priority' | 'oldest' | 'newest')
          }
          options={SORT_OPTIONS}
        />
      </div>

      <CalloutBanner
        className="mb-5"
        title={`Showing ${filteredReports.length} ${filteredReports.length === 1 ? 'item' : 'items'}`}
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
        caption="Reported posts, photos, and videos moderation queue"
        columns={columns}
        data={filteredReports}
        rowKey={(row) => row.id}
        highlightFirstRow
        footer={`Showing ${filteredReports.length} of ${reports.length} reports · Example data`}
        emptyState={
          hasActiveFilters ? (
            <StateCard
              eyebrow="Search · No results"
              title="No matching reports."
              description="Try a different keyword, content type, or clear the current filters."
              actionLabel="Clear filters"
              onAction={() => {
                setActiveTab('all');
                setSearch('');
                setReason('all');
                setStatus('all');
              }}
            />
          ) : (
            <StateCard
              eyebrow="Moderation · Empty"
              title="You’re all caught up."
              description="No posts, photos, or videos are waiting for review."
              actionLabel="Back to overview"
              actionTo="/"
            />
          )
        }
      />
    </div>
  );
}
