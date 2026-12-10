import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  PageHeader,
  SelectInput,
  StatCard,
} from '../../design-system';
import { useAdmin } from '../../store/AdminContext';

export default function DashboardPage() {
  const {
    reports,
    shops,
    users,
    pendingReportsCount,
    pendingShopsCount,
    activeUsersCount,
  } = useAdmin();
  const [reportSort, setReportSort] = useState<'oldest' | 'newest'>('oldest');

  const previewReports = useMemo(() => {
    const pending = reports.filter((r) => r.status === 'Needs review');
    const source = pending.length > 0 ? pending : reports;
    return [...source]
      .sort((a, b) =>
        reportSort === 'oldest'
          ? a.submittedTimestamp - b.submittedTimestamp
          : b.submittedTimestamp - a.submittedTimestamp,
      )
      .slice(0, 2);
  }, [reports, reportSort]);

  const previewShop = useMemo(
    () => shops.find((s) => s.status === 'Pending review') ?? shops[0],
    [shops],
  );

  const previewUsers = useMemo(() => users.slice(0, 3), [users]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Community overview"
        subtitle="Keep the neighborhood useful, welcoming, and safe."
        meta="10 November 2026"
      />

      {/* KPI Row */}
      <section aria-label="Key metrics" className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard value={pendingReportsCount} label="Reported posts" />
        <StatCard value={pendingShopsCount} label="Pending shops" />
        <StatCard value={activeUsersCount.toLocaleString()} label="Active users" />
      </section>

      {/* Reported posts preview */}
      <Card padding="md">
        <CardHeader
          title="Reported posts"
          action={
            <SelectInput
              aria-label="Sort reported posts"
              value={reportSort}
              onChange={(e) => setReportSort(e.target.value as 'oldest' | 'newest')}
              options={[
                { value: 'oldest', label: 'Oldest first' },
                { value: 'newest', label: 'Newest first' },
              ]}
              className="border-transparent bg-transparent text-small py-1.5 min-h-9 pr-8"
            />
          }
        />

        <div className="overflow-x-auto -mx-6 px-6">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-border-subtle">
                <th scope="col" className="pb-3 pr-4 text-small font-semibold text-secondary">
                  Post / place
                </th>
                <th scope="col" className="pb-3 px-4 text-small font-semibold text-secondary">
                  Reported by
                </th>
                <th scope="col" className="pb-3 px-4 text-small font-semibold text-secondary">
                  Reason
                </th>
                <th scope="col" className="pb-3 px-4 text-small font-semibold text-secondary">
                  Status
                </th>
                <th scope="col" className="pb-3 pl-4 text-small font-semibold text-secondary">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {previewReports.map((report) => (
                <tr key={report.id}>
                  <td className="py-4 pr-4 text-small font-medium text-text whitespace-nowrap">
                    {report.title} / {report.placeName}
                  </td>
                  <td className="py-4 px-4 text-small text-text whitespace-nowrap">
                    {report.reportedBy}
                  </td>
                  <td className="py-4 px-4 text-small text-text whitespace-nowrap">
                    {report.reason}
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    <Badge
                      variant="text"
                      tone={
                        report.status === 'Needs review'
                          ? 'warning'
                          : report.status === 'Removed'
                            ? 'danger'
                            : 'positive'
                      }
                    >
                      {report.status}
                    </Badge>
                  </td>
                  <td className="py-4 pl-4 whitespace-nowrap">
                    <Button
                      to={`/moderation/${report.id}`}
                      variant="secondary"
                      size="sm"
                      className="min-w-[132px]"
                    >
                      Review
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Shop approvals preview */}
      {previewShop && (
        <Card padding="md">
          <CardHeader title="Shop approvals" />

          <div className="grid grid-cols-1 md:grid-cols-[1.6fr_1fr_1fr] gap-4 pb-3 border-b border-border-subtle text-small font-semibold text-secondary">
            <div>Business</div>
            <div>Submitted</div>
            <div>Verification</div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[1.6fr_1fr_1fr] gap-4 pt-4 items-center">
            <div>
              <div className="text-small sm:text-body font-semibold text-text">
                {previewShop.name} · {previewShop.category}
              </div>
              <div className="text-small text-secondary mt-1">{previewShop.locationLine1}</div>
            </div>
            <div className="text-small text-secondary">{previewShop.submittedAt}</div>
            <div className="flex flex-col items-start md:items-end gap-3">
              <Badge
                variant="text"
                tone={
                  previewShop.verificationSummary === 'Documents ready'
                    ? 'positive'
                    : 'neutral'
                }
              >
                {previewShop.verificationSummary}
              </Badge>
              <Button
                to={`/shop-approvals/${previewShop.id}`}
                variant="secondary"
                size="sm"
                className="min-w-[144px]"
              >
                Review shop
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* User management preview */}
      <Card padding="md">
        <CardHeader
          title="User management"
          action={
            <Button to="/users" variant="secondary" size="md" className="min-w-[180px]">
              Search users
            </Button>
          }
        />

        <div className="overflow-x-auto -mx-6 px-6">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-border-subtle">
                <th scope="col" className="pb-3 pr-4 text-small font-semibold text-secondary">
                  Name
                </th>
                <th scope="col" className="pb-3 px-4 text-small font-semibold text-secondary">
                  Email
                </th>
                <th scope="col" className="pb-3 px-4 text-small font-semibold text-secondary">
                  Role
                </th>
                <th scope="col" className="pb-3 px-4 text-small font-semibold text-secondary">
                  Status
                </th>
                <th scope="col" className="pb-3 pl-4 text-small font-semibold text-secondary">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {previewUsers.map((user) => (
                <tr key={user.id}>
                  <td className="py-4 pr-4 text-small font-medium text-text whitespace-nowrap">
                    {user.name}
                  </td>
                  <td className="py-4 px-4 text-small text-text whitespace-nowrap">
                    {user.email}
                  </td>
                  <td className="py-4 px-4 text-small text-text whitespace-nowrap">
                    {user.role}
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    <Badge
                      variant="text"
                      tone={
                        user.status === 'Active'
                          ? 'positive'
                          : user.status === 'Suspended'
                            ? 'danger'
                            : 'warning'
                      }
                    >
                      {user.status}
                    </Badge>
                  </td>
                  <td className="py-4 pl-4 whitespace-nowrap">
                    <Button
                      to={`/users/${user.id}`}
                      variant="link"
                      rightIcon={<ArrowRight size={14} aria-hidden="true" />}
                    >
                      Manage
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
