import { useMemo, useState, type FormEvent } from 'react';
import { FolderPlus, Plus, Power, RotateCcw } from 'lucide-react';
import {
  Badge,
  Button,
  CalloutBanner,
  ConfirmModal,
  DataTable,
  FilterBar,
  FormModal,
  PageHeader,
  SelectInput,
  StatCard,
  StateCard,
  TextInput,
  TierBadge,
  type DataTableColumn,
} from '../../design-system';
import type { AdminPlace } from '../../data/mockAdminData';
import { useAdmin } from '../../store/AdminContext';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
];

export default function ShopsManagementPage() {
  const {
    managedShops,
    categories,
    deactivateShop,
    reactivateShop,
    categorizeShop,
    addCategory,
  } = useAdmin();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deactivateTarget, setDeactivateTarget] = useState<AdminPlace | null>(null);
  const [categoriesModalOpen, setCategoriesModalOpen] = useState(false);

  // New category form state
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDesc, setNewCategoryDesc] = useState('');
  const [categoryError, setCategoryError] = useState<string | undefined>(undefined);

  const activeCount = useMemo(
    () => managedShops.filter((s) => s.status === 'Active').length,
    [managedShops],
  );
  const inactiveCount = useMemo(
    () => managedShops.filter((s) => s.status === 'Inactive').length,
    [managedShops],
  );

  const categoryFilterOptions = useMemo(
    () => [
      { value: 'all', label: 'All categories' },
      ...categories.map((c) => ({ value: c.name, label: c.name })),
    ],
    [categories],
  );

  const categorySelectOptions = useMemo(
    () => categories.map((c) => ({ value: c.name, label: c.name })),
    [categories],
  );

  const filteredShops = useMemo(() => {
    const q = search.trim().toLowerCase();
    return managedShops.filter((shop) => {
      if (categoryFilter !== 'all' && shop.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && shop.status !== statusFilter) return false;
      if (
        q &&
        !`${shop.name} ${shop.ownerName} ${shop.locationLabel} ${shop.category}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [managedShops, search, categoryFilter, statusFilter]);

  const handleAddCategory = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      setCategoryError('Enter a category name.');
      return;
    }
    const added = addCategory(trimmed, newCategoryDesc);
    if (!added) {
      setCategoryError('A category with this name already exists.');
      return;
    }
    setNewCategoryName('');
    setNewCategoryDesc('');
    setCategoryError(undefined);
  };

  const columns: DataTableColumn<AdminPlace>[] = [
    {
      key: 'shop',
      header: 'Shop / location',
      render: (row) => (
        <div className="flex items-center gap-3.5 min-w-[220px]">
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
              {row.ownerName} · {row.locationLabel}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      className: 'whitespace-nowrap',
      render: (row) => (
        <div className="min-w-[152px]">
          <SelectInput
            aria-label={`Category for ${row.name}`}
            value={row.category}
            onChange={(e) => categorizeShop(row.id, e.target.value)}
            options={categorySelectOptions}
            className="min-h-9 py-1.5 text-small"
          />
        </div>
      ),
    },
    {
      key: 'tier',
      header: 'Tier',
      className: 'whitespace-nowrap',
      render: (row) => <TierBadge tier={row.tier} size="sm" />,
    },
    {
      key: 'status',
      header: 'Status',
      className: 'whitespace-nowrap',
      render: (row) => (
        <Badge tone={row.status === 'Active' ? 'positive' : 'neutral'}>
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'whitespace-nowrap',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button to={`/shops/${row.id}/edit`} variant="secondary" size="sm">
            Edit
          </Button>
          {row.status === 'Active' ? (
            <Button
              variant="muted"
              size="sm"
              leftIcon={<Power size={14} aria-hidden="true" />}
              onClick={() => setDeactivateTarget(row)}
            >
              Deactivate
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<RotateCcw size={14} aria-hidden="true" />}
              onClick={() => reactivateShop(row.id)}
              className="bg-positive-soft text-positive hover:bg-positive-soft/80"
            >
              Reactivate
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Shop management"
        subtitle="Create, edit, categorize, and manage active or deactivated places around ABAC."
        meta={
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="secondary"
              size="md"
              leftIcon={<FolderPlus size={16} aria-hidden="true" />}
              onClick={() => setCategoriesModalOpen(true)}
            >
              Manage categories
            </Button>
            <Button
              to="/shops/new"
              variant="primary"
              size="md"
              leftIcon={<Plus size={16} aria-hidden="true" />}
            >
              Add shop
            </Button>
          </div>
        }
      />

      <section aria-label="Shop summary" className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
        <StatCard value={activeCount} label="Active shops" />
        <StatCard value={inactiveCount} label="Inactive shops" />
        <StatCard value={categories.length} label="Categories" />
      </section>

      <FilterBar>
        <TextInput
          label="Search shops"
          placeholder="Search shop, owner, or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <SelectInput
          label="Category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          options={categoryFilterOptions}
        />
        <SelectInput
          label="Status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={STATUS_OPTIONS}
        />
      </FilterBar>

      <CalloutBanner
        className="mb-5"
        title={`Managed directory · ${filteredShops.length} ${filteredShops.length === 1 ? 'shop' : 'shops'}`}
        rightContent={
          <span className="text-secondary">
            Changes sync immediately with Places map & Activity log
          </span>
        }
      />

      <DataTable
        caption="Managed local shops directory"
        columns={columns}
        data={filteredShops}
        rowKey={(row) => row.id}
        highlightFirstRow
        footer={`Showing ${filteredShops.length} of ${managedShops.length} managed shops · Example data`}
        emptyState={
          <StateCard
            eyebrow="Search · No results"
            title="No matching shops."
            description="Try a different search term, category, or clear the current filters."
            actionLabel="Clear filters"
            onAction={() => {
              setSearch('');
              setCategoryFilter('all');
              setStatusFilter('all');
            }}
          />
        }
      />

      {/* Deactivate shop confirmation modal */}
      <ConfirmModal
        open={deactivateTarget !== null}
        title={deactivateTarget ? `Deactivate ${deactivateTarget.name}?` : 'Deactivate shop?'}
        description="This shop will be hidden from students and marked Inactive until an admin reactivates it."
        reasonLabel="Reason for deactivation"
        defaultReason="Temporarily closed or listing details under review."
        confirmLabel="Deactivate shop"
        confirmVariant="danger"
        onCancel={() => setDeactivateTarget(null)}
        onConfirm={(reason) => {
          if (deactivateTarget) {
            deactivateShop(deactivateTarget.id, reason);
          }
          setDeactivateTarget(null);
        }}
      />

      {/* Manage categories modal */}
      <FormModal
        open={categoriesModalOpen}
        title="Shop categories"
        description="Organize places around ABAC Suvarnabhumi into clear categories."
        onClose={() => {
          setCategoriesModalOpen(false);
          setCategoryError(undefined);
        }}
      >
        <ul className="divide-y divide-border-subtle mb-6">
          {categories.map((cat) => {
            const count = managedShops.filter((s) => s.category === cat.name).length;
            return (
              <li
                key={cat.id}
                className="py-3 first:pt-0 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="text-small font-semibold text-text">{cat.name}</div>
                  <div className="text-xs text-secondary mt-0.5">{cat.description}</div>
                </div>
                <Badge tone={count > 0 ? 'primary' : 'neutral'}>
                  {count} {count === 1 ? 'shop' : 'shops'}
                </Badge>
              </li>
            );
          })}
        </ul>

        <form onSubmit={handleAddCategory} className="pt-5 border-t border-border-subtle space-y-4">
          <h3 className="text-small font-semibold text-text">Add new category</h3>
          <TextInput
            label="Category name"
            placeholder="e.g. Bakery, Fitness, Pharmacy"
            value={newCategoryName}
            onChange={(e) => {
              setNewCategoryName(e.target.value);
              setCategoryError(undefined);
            }}
            error={categoryError}
          />
          <TextInput
            label="Short description"
            placeholder="Brief description of places in this category"
            value={newCategoryDesc}
            onChange={(e) => setNewCategoryDesc(e.target.value)}
          />
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="secondary"
              size="md"
              onClick={() => setCategoriesModalOpen(false)}
            >
              Done
            </Button>
            <Button type="submit" variant="primary" size="md">
              Add category
            </Button>
          </div>
        </form>
      </FormModal>
    </div>
  );
}
