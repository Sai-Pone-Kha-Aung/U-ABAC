import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  Badge,
  Button,
  CalloutBanner,
  Card,
  ConfirmModal,
  PageHeader,
  SelectInput,
  StatCard,
  StateCard,
  TextArea,
} from '../../design-system';
import type { UserRole } from '../../data/mockAdminData';
import { useAdmin } from '../../store/AdminContext';

const ROLE_OPTIONS: Array<{ value: UserRole; label: string }> = [
  { value: 'User', label: 'User' },
  { value: 'Shop owner', label: 'Shop owner' },
  { value: 'Moderator', label: 'Moderator' },
  { value: 'Admin', label: 'Admin' },
];

const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  User: 'Can explore places, save favorites, and share community experiences.',
  'Shop owner': 'Can manage their verified shop page, hours, menu, and promotions.',
  Moderator: 'Can review reported posts and handle community moderation queues.',
  Admin: 'Full access to shops, user roles, workspace settings, and audit logs.',
};

const ACTION_REASONS = [
  { value: 'Account security review', label: 'Account security review' },
  { value: 'Repeated policy violations', label: 'Repeated policy violations' },
  { value: 'Spam or commercial abuse', label: 'Spam or commercial abuse' },
  { value: 'Temporary user request', label: 'Temporary user request' },
];

const DURATION_OPTIONS = [
  { value: '7 days', label: '7 days' },
  { value: '30 days', label: '30 days' },
  { value: 'Indefinite', label: 'Indefinite (until reactivated)' },
];

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export default function UserDetailPage() {
  const { userId } = useParams<{ userId: string }>();
  const { users, suspendUser, reactivateUser, changeUserRole } = useAdmin();

  const user = users.find((u) => u.id === userId) ?? users[0];

  const [selectedRole, setSelectedRole] = useState<UserRole>(user?.role ?? 'User');
  const [actionReason, setActionReason] = useState('Account security review');
  const [duration, setDuration] = useState('7 days');
  const [internalNote, setInternalNote] = useState(
    'Temporary suspension during a review of an account policy or security concern.',
  );
  const [suspendModalOpen, setSuspendModalOpen] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);

  useEffect(() => {
    if (user) {
      setSelectedRole(user.role);
    }
  }, [user?.id, user?.role]);

  if (!user) {
    return (
      <StateCard
        eyebrow="Users · Not found"
        title="User account not found."
        description="The requested account could not be found in this workspace."
        actionLabel="Back to users"
        actionTo="/users"
      />
    );
  }

  const isRoleChanged = selectedRole !== user.role;

  return (
    <div>
      <PageHeader
        title="User account"
        subtitle={`Users / ${user.id} · Joined ${user.joinedAt}`}
        backTo="/users"
        backLabel="Back to users"
      />

      {user.status === 'Suspended' && (
        <CalloutBanner
          tone="warning"
          className="mb-6"
          title={`Account suspended${user.suspensionDuration ? ` · ${user.suspensionDuration}` : ''}`}
          description={
            user.suspensionReason ||
            'This user cannot sign in or post until an admin reactivates the account.'
          }
          rightContent={
            <Button variant="primary" size="sm" onClick={() => reactivateUser(user.id)}>
              Reactivate now
            </Button>
          }
        />
      )}

      {/* Profile header card */}
      <Card padding="lg" className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-5 min-w-0">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="w-18 h-18 rounded-full object-cover shrink-0 border border-border-subtle"
              />
            ) : (
              <div
                aria-hidden="true"
                className="w-18 h-18 rounded-full bg-primary-soft text-primary font-bold text-section flex items-center justify-center shrink-0"
              >
                {getInitials(user.name)}
              </div>
            )}

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-[1.5rem] font-bold text-text tracking-[-0.015em]">
                  {user.name}
                </h2>
                <Badge tone="neutral">{user.role}</Badge>
              </div>
              <p className="text-small sm:text-body text-secondary mt-1">
                {user.email} · {user.role}
              </p>
              <p className="text-small text-secondary mt-1">
                {user.emailVerified ? 'Email verified' : 'Email unverified'} · Last active{' '}
                {user.lastActive}
              </p>
            </div>
          </div>

          <Badge
            tone={
              user.status === 'Active'
                ? 'primary'
                : user.status === 'Suspended'
                  ? 'danger'
                  : 'warning'
            }
            className="min-w-[132px] justify-center px-4 py-2"
          >
            {user.status}
          </Badge>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
        {/* Left column */}
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard value={user.publicExperiences} label="Public experiences" />
            <StatCard value={user.savedPlaces} label="Saved places" />
            <StatCard value={user.previousViolations} label="Previous violations" />
          </div>

          <Card padding="lg">
            <h2 className="text-[1.125rem] font-bold text-text mb-4">Recent activity</h2>
            <ul className="divide-y divide-border-subtle">
              {user.recentActivity.map((item, idx) => (
                <li
                  key={`${item.title}-${item.subtitle}-${idx}`}
                  className="py-4 first:pt-1 last:pb-1"
                >
                  <div className="text-small sm:text-body font-semibold text-text">
                    {item.title}
                  </div>
                  <div className="text-small text-secondary mt-0.5">{item.subtitle}</div>
                </li>
              ))}
            </ul>
          </Card>

          <div>
            <Button to="/activity-log" variant="secondary" size="md" className="min-w-[180px]">
              View activity log
            </Button>
          </div>
        </div>

        {/* Right column: Role management + Suspend / Account access */}
        <div className="space-y-6">
          <Card padding="lg">
            <h2 className="text-[1.125rem] font-bold text-text">Role & permissions</h2>
            <p className="text-small text-secondary mt-1.5 leading-relaxed">
              Assign the minimum role required for this person’s responsibilities.
            </p>

            <div className="mt-4 space-y-3">
              <SelectInput
                label="Account role"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                options={ROLE_OPTIONS}
              />
              <p className="text-xs text-secondary leading-relaxed">
                {ROLE_DESCRIPTIONS[selectedRole]}
              </p>
            </div>

            <div className="mt-5">
              <Button
                variant="secondary"
                size="lg"
                fullWidth
                disabled={!isRoleChanged}
                onClick={() => setRoleModalOpen(true)}
              >
                Change role
              </Button>
            </div>
          </Card>

          <Card padding="lg">
            <h2 className="text-[1.125rem] font-bold text-text">Account access</h2>
            <p className="text-small text-secondary mt-2 leading-relaxed">
              Suspend only when necessary. Record a clear reason and notify the user of the
              decision.
            </p>

            <div className="space-y-4 mt-5">
              <SelectInput
                label="Action reason"
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
                options={ACTION_REASONS}
              />

              <SelectInput
                label="Suspension duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                options={DURATION_OPTIONS}
              />

              <TextArea
                label="Internal note"
                value={internalNote}
                onChange={(e) => setInternalNote(e.target.value)}
                rows={3}
                surface="canvas"
              />
            </div>

            <div className="mt-6 space-y-3">
              {user.status === 'Active' ? (
                <Button
                  variant="danger"
                  size="lg"
                  fullWidth
                  onClick={() => setSuspendModalOpen(true)}
                >
                  Suspend account
                </Button>
              ) : (
                <>
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    onClick={() => reactivateUser(user.id)}
                  >
                    Reactivate account
                  </Button>
                  {user.status === 'Restricted' && (
                    <Button
                      variant="danger"
                      size="md"
                      fullWidth
                      onClick={() => setSuspendModalOpen(true)}
                    >
                      Escalate to suspension
                    </Button>
                  )}
                </>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Confirm suspend user modal */}
      <ConfirmModal
        open={suspendModalOpen}
        title={`Suspend ${user.name}?`}
        description={`${user.name} will be unable to sign in, post experiences, or manage listings for ${duration.toLowerCase()}.`}
        reasonLabel="Reason for suspension"
        defaultReason={`${actionReason} · ${internalNote}`}
        confirmLabel="Suspend account"
        confirmVariant="danger"
        onCancel={() => setSuspendModalOpen(false)}
        onConfirm={(reason) => {
          suspendUser(user.id, reason, duration);
          setSuspendModalOpen(false);
        }}
      />

      {/* Confirm change role modal */}
      <ConfirmModal
        open={roleModalOpen}
        title={`Change role for ${user.name}?`}
        description="Permissions update immediately on their next session and are recorded for auditability."
        extraContent={
          <div className="flex items-center justify-center gap-3 rounded-xl bg-canvas px-4 py-3 text-small font-semibold">
            <Badge tone="neutral">{user.role}</Badge>
            <ArrowRight size={16} className="text-secondary" aria-hidden="true" />
            <Badge tone="primary">{selectedRole}</Badge>
          </div>
        }
        reasonLabel="Reason for role change"
        defaultReason={`Updated account role from ${user.role} to ${selectedRole}.`}
        confirmLabel="Confirm role change"
        onCancel={() => setRoleModalOpen(false)}
        onConfirm={(reason) => {
          changeUserRole(user.id, selectedRole, reason);
          setRoleModalOpen(false);
        }}
      />
    </div>
  );
}
