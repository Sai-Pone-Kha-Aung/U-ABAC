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
import type { AdminUser } from '../../data/mockAdminData';
import { useAdmin } from '../../store/AdminContext';

const ROLE_OPTIONS = [
  { value: 'all', label: 'All roles' },
  { value: 'User', label: 'User' },
  { value: 'Shop owner', label: 'Shop owner' },
  { value: 'Moderator', label: 'Moderator' },
  { value: 'Admin', label: 'Admin' },
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'Active', label: 'Active' },
  { value: 'Suspended', label: 'Suspended' },
  { value: 'Restricted', label: 'Restricted' },
];

export default function UsersListPage() {
  const { users, activeUsersCount } = useAdmin();
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [status, setStatus] = useState('all');

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (role !== 'all' && u.role !== role) return false;
      if (status !== 'all' && u.status !== status) return false;
      if (q && !`${u.name} ${u.email} ${u.id} ${u.role}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [users, search, role, status]);

  const columns: DataTableColumn<AdminUser>[] = [
    {
      key: 'name',
      header: 'Name',
      className: 'text-small sm:text-[0.9375rem] font-semibold text-text whitespace-nowrap',
      render: (row) => row.name,
    },
    {
      key: 'email',
      header: 'Email',
      className: 'text-small text-secondary whitespace-nowrap',
      render: (row) => row.email,
    },
    {
      key: 'role',
      header: 'Role',
      className: 'text-small text-text whitespace-nowrap',
      render: (row) => (
        <Badge
          variant="text"
          tone={
            row.role === 'Admin' || row.role === 'Moderator' ? 'primary' : 'neutral'
          }
          className={
            row.role === 'Admin' || row.role === 'Moderator'
              ? 'font-semibold'
              : 'text-text font-normal'
          }
        >
          {row.role}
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
            row.status === 'Active'
              ? 'primary'
              : row.status === 'Suspended'
                ? 'danger'
                : 'warning'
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
          to={`/users/${row.id}`}
          variant="secondary"
          size="md"
          className="min-w-[176px]"
        >
          Manage user
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="User management"
        subtitle="Find users, review account activity, change roles, and suspend or restore access."
      />

      <FilterBar>
        <TextInput
          label="Search users"
          placeholder="Name or email address..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <SelectInput
          label="Role"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          options={ROLE_OPTIONS}
        />
        <SelectInput
          label="Account status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          options={STATUS_OPTIONS}
        />
      </FilterBar>

      <CalloutBanner
        className="mb-5"
        title={
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-primary tabular-nums">
              {activeUsersCount.toLocaleString()}
            </span>
            <span className="font-normal text-secondary">
              active users · All roles and account statuses shown below
            </span>
          </div>
        }
      />

      <DataTable
        caption="Community user directory"
        columns={columns}
        data={filteredUsers}
        rowKey={(row) => row.id}
        highlightFirstRow
        footer={`${filteredUsers.length} example records shown · 2,442 total users`}
        emptyState={
          <StateCard
            eyebrow="Search · No results"
            title="No matching users."
            description="Try a different name, email address, or clear the current filters."
            actionLabel="Clear filters"
            onAction={() => {
              setSearch('');
              setRole('all');
              setStatus('all');
            }}
          />
        }
      />
    </div>
  );
}
