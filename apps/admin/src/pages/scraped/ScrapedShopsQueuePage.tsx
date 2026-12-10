import { useMemo, useState } from 'react';
import { Clock, GitMerge, Layers } from 'lucide-react';
import {
  Badge,
  Button,
  CalloutBanner,
  DataTable,
  FilterBar,
  PageHeader,
  SelectInput,
  StatCard,
  StateCard,
  TextInput,
  cn,
  type DataTableColumn,
} from '../../design-system';
import type { ScrapeSource, ScrapedShopCandidate } from '../../data/mockAdminData';
import { useAdmin } from '../../store/AdminContext';
import {
  SOURCE_PLATFORM_META,
  SourcePlatformBadge,
} from './components/SourcePlatformBadge';
import { CronScheduleModal } from './components/CronScheduleModal';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'Pending review', label: 'Pending review' },
  { value: 'Approved', label: 'Approved' },
  { value: 'Merged', label: 'Merged' },
  { value: 'Rejected', label: 'Rejected' },
];

const DUPLICATE_FILTER_OPTIONS = [
  { value: 'all', label: 'All items' },
  { value: 'duplicates', label: 'Duplicates only' },
  { value: 'new', label: 'New places only' },
];

type SourceTab = 'all' | ScrapeSource;

const SOURCE_ORDER: ScrapeSource[] = ['google_maps', 'facebook', 'instagram', 'tiktok'];

export default function ScrapedShopsQueuePage() {
  const { scrapedShops, scraperJobs, pendingScrapedCount } = useAdmin();
  const [sourceTab, setSourceTab] = useState<SourceTab>('all');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [duplicateFilter, setDuplicateFilter] = useState('all');
  const [cronModalOpen, setCronModalOpen] = useState(false);

  const activeCronCount = useMemo(
    () => scraperJobs.filter((j) => j.enabled).length,
    [scraperJobs],
  );

  const duplicatePendingCount = useMemo(
    () =>
      scrapedShops.filter(
        (s) => s.status === 'Pending review' && Boolean(s.duplicateMatch),
      ).length,
    [scrapedShops],
  );

  const resolvedCount = useMemo(
    () =>
      scrapedShops.filter(
        (s) => s.status === 'Approved' || s.status === 'Merged',
      ).length,
    [scrapedShops],
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scrapedShops.filter((item) => {
      if (sourceTab !== 'all' && item.source !== sourceTab) return false;
      if (status !== 'all' && item.status !== status) return false;
      if (duplicateFilter === 'duplicates' && !item.duplicateMatch) return false;
      if (duplicateFilter === 'new' && item.duplicateMatch) return false;
      if (
        q &&
        !`${item.name} ${item.locationLabel} ${item.sourceHandle ?? ''} ${item.category}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [scrapedShops, sourceTab, search, status, duplicateFilter]);

  const hasActiveFilters =
    sourceTab !== 'all' ||
    search.trim() !== '' ||
    status !== 'all' ||
    duplicateFilter !== 'all';

  const columns: DataTableColumn<ScrapedShopCandidate>[] = [
    {
      key: 'shop',
      header: 'Scraped shop',
      render: (row) => (
        <div className="flex items-center gap-3.5 min-w-[240px]">
          <img
            src={row.coverUrl}
            alt={row.name}
            className="w-12 h-12 rounded-xl object-cover shrink-0 border border-border-subtle"
          />
          <div className="min-w-0">
            <div className="text-small sm:text-[0.9375rem] font-semibold text-text truncate">
              {row.name}
            </div>
            <div className="text-xs sm:text-small text-secondary truncate mt-0.5">
              {row.category} · {row.locationLabel}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'source',
      header: 'Source',
      className: 'whitespace-nowrap',
      render: (row) => (
        <div>
          <SourcePlatformBadge source={row.source} />
          <div className="text-xs text-secondary mt-1 tabular-nums">{row.scrapedAt}</div>
        </div>
      ),
    },
    {
      key: 'duplicate',
      header: 'Duplicate check',
      className: 'whitespace-nowrap',
      render: (row) =>
        row.duplicateMatch ? (
          <div>
            <Badge tone="warning" className="gap-1">
              <GitMerge size={12} aria-hidden="true" />
              <span>Duplicate · {row.duplicateMatch.confidence}%</span>
            </Badge>
            <div className="text-xs text-secondary mt-1">
              Matches {row.duplicateMatch.targetShopName}
            </div>
          </div>
        ) : (
          <div>
            <Badge variant="text" tone="positive">
              New place
            </Badge>
            <div className="text-xs text-secondary mt-0.5">
              {row.confidenceScore}% confidence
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
            row.status === 'Pending review'
              ? 'primary'
              : row.status === 'Approved' || row.status === 'Merged'
                ? 'positive'
                : 'danger'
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
          to={`/scraped-shops/${row.id}`}
          variant="secondary"
          size="md"
          className="min-w-[144px]"
        >
          {row.duplicateMatch ? 'Review / merge' : 'Review shop'}
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Scraped shop queue"
        subtitle="Review, edit, approve, or merge local places collected from Google Maps, Facebook, Instagram, and TikTok."
        meta={
          <Button
            variant="secondary"
            size="md"
            leftIcon={<Clock size={16} aria-hidden="true" />}
            onClick={() => setCronModalOpen(true)}
          >
            Cron schedules ({activeCronCount}/{scraperJobs.length} active)
          </Button>
        }
      />

      <section aria-label="Scraped queue metrics" className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
        <StatCard value={pendingScrapedCount} label="Pending scraped" />
        <StatCard value={duplicatePendingCount} label="Possible duplicates" />
        <StatCard value={resolvedCount} label="Approved / merged" />
      </section>

      {/* Source platform tabs */}
      <div
        role="tablist"
        aria-label="Filter scraped shops by platform"
        className="flex flex-wrap items-center gap-2.5 mb-5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={sourceTab === 'all'}
          onClick={() => setSourceTab('all')}
          className={cn(
            'inline-flex items-center gap-2 min-h-11 px-4 py-2 rounded-full text-small font-semibold transition-colors cursor-pointer border',
            sourceTab === 'all'
              ? 'bg-primary text-surface border-primary'
              : 'bg-surface text-text border-border hover:bg-surface-subtle',
          )}
        >
          <Layers size={15} aria-hidden="true" />
          <span>All sources</span>
          <span
            className={cn(
              'tabular-nums text-xs px-1.5 py-0.5 rounded-full',
              sourceTab === 'all'
                ? 'bg-surface/20 text-surface'
                : 'bg-surface-muted text-secondary',
            )}
          >
            {scrapedShops.length}
          </span>
        </button>

        {SOURCE_ORDER.map((source) => {
          const { label, Icon } = SOURCE_PLATFORM_META[source];
          const count = scrapedShops.filter((s) => s.source === source).length;
          const isSelected = sourceTab === source;
          return (
            <button
              key={source}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSourceTab(source)}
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

      <FilterBar>
        <TextInput
          label="Search scraped shops"
          placeholder="Search name, handle, or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <SelectInput
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          options={STATUS_OPTIONS}
        />
        <SelectInput
          label="Duplicate check"
          value={duplicateFilter}
          onChange={(e) => setDuplicateFilter(e.target.value)}
          options={DUPLICATE_FILTER_OPTIONS}
        />
      </FilterBar>

      <CalloutBanner
        className="mb-5"
        title={`Automated ingestion · ${activeCronCount} of ${scraperJobs.length} cron jobs active`}
        description="Scraped records stay in this staging queue until approved, merged, or dismissed."
        rightContent={
          <Button variant="link" onClick={() => setCronModalOpen(true)}>
            Configure schedules →
          </Button>
        }
      />

      <DataTable
        caption="Scraped shop candidates review queue"
        columns={columns}
        data={filteredItems}
        rowKey={(row) => row.id}
        highlightFirstRow
        footer={`Showing ${filteredItems.length} of ${scrapedShops.length} scraped candidates · Example data`}
        emptyState={
          hasActiveFilters ? (
            <StateCard
              eyebrow="Search · No results"
              title="No matching scraped shops."
              description="Try a different source platform, keyword, or clear the current filters."
              actionLabel="Clear filters"
              onAction={() => {
                setSourceTab('all');
                setSearch('');
                setStatus('all');
                setDuplicateFilter('all');
              }}
            />
          ) : (
            <StateCard
              eyebrow="Scraped queue · Empty"
              title="No scraped shops waiting."
              description="New candidates discovered by your cron jobs will appear here."
              actionLabel="Manage cron schedules"
              onAction={() => setCronModalOpen(true)}
            />
          )
        }
      />

      <CronScheduleModal
        open={cronModalOpen}
        onClose={() => setCronModalOpen(false)}
      />
    </div>
  );
}
