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
import type { ShopApplication } from '../../data/mockAdminData';
import { useAdmin } from '../../store/AdminContext';

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'All categories' },
  { value: 'Cafe', label: 'Cafe' },
  { value: 'Apartment', label: 'Apartment' },
  { value: 'Restaurant', label: 'Restaurant' },
];

const SORT_OPTIONS = [
  { value: 'oldest', label: 'Oldest first' },
  { value: 'newest', label: 'Newest first' },
];

export default function ShopApprovalsPage() {
  const { shops, pendingShopsCount } = useAdmin();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState<'oldest' | 'newest'>('oldest');

  const filteredShops = useMemo(() => {
    const q = search.trim().toLowerCase();
    return shops
      .filter((s) => {
        if (category !== 'all' && s.category !== category) return false;
        if (
          q &&
          !`${s.name} ${s.ownerName} ${s.category} ${s.locationLine1}`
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
  }, [shops, search, category, sort]);

  const hasActiveFilters = search.trim() !== '' || category !== 'all';

  const columns: DataTableColumn<ShopApplication>[] = [
    {
      key: 'business',
      header: 'Business / owner',
      render: (row) => (
        <div>
          <div className="text-body font-bold text-text">{row.name}</div>
          <div className="text-small text-secondary mt-1">
            {row.category} · {row.ownerName} · {row.submittedAt}
          </div>
        </div>
      ),
    },
    {
      key: 'verification',
      header: 'Verification',
      className: 'whitespace-nowrap',
      render: (row) => (
        <Badge
          variant="text"
          tone={row.verificationSummary === 'Documents ready' ? 'positive' : 'neutral'}
        >
          {row.verificationSummary}
        </Badge>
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
              : row.status === 'Approved'
                ? 'positive'
                : row.status === 'Changes requested'
                  ? 'warning'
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
          to={`/shop-approvals/${row.id}`}
          variant="secondary"
          size="md"
          className="min-w-[184px]"
        >
          Review application
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Shop approvals"
        subtitle="Help real local businesses join U-ABAC. Verify ownership, location, and page details."
      />

      <FilterBar>
        <TextInput
          label="Search applications"
          placeholder="Search shop or owner..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <SelectInput
          label="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          options={CATEGORY_OPTIONS}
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
        title={`All applications · ${filteredShops.length}`}
        rightContent={
          <>
            <span className="font-bold text-primary tabular-nums">{pendingShopsCount}</span>
            <span className="text-secondary">awaiting review</span>
          </>
        }
      />

      <DataTable
        caption="Pending shop applications"
        columns={columns}
        data={filteredShops}
        rowKey={(row) => row.id}
        highlightFirstRow
        footer={`Showing ${filteredShops.length} applications · Example data`}
        emptyState={
          hasActiveFilters ? (
            <StateCard
              eyebrow="Search · No results"
              title="No matching applications."
              description="Try a different business name, owner, or clear the current filters."
              actionLabel="Clear filters"
              onAction={() => {
                setSearch('');
                setCategory('all');
              }}
            />
          ) : (
            <StateCard
              eyebrow="Shop approvals · Empty"
              title="No pending applications."
              description="All submitted business pages have been reviewed."
              actionLabel="Back to overview"
              actionTo="/"
            />
          )
        }
      />

      <CalloutBanner
        className="mt-5 py-5"
        title="A consistent standard for every shop"
        description="Approve only when the owner, business details, and map location can be verified."
      />
    </div>
  );
}
