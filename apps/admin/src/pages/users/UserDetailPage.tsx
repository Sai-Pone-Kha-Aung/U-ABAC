import { useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Badge,
  Button,
  Card,
  ConfirmModal,
  PageHeader,
  SelectInput,
  StatCard,
  StateCard,
  TextArea,
} from '../../design-system';
import { useAdmin } from '../../store/AdminContext';

const ACTION_REASONS = [
  { value: 'Account security review', label: 'Account security review' },
  { value: 'Repeated policy violations', label: 'Repeated policy violations' },
  { value: 'Spam or commercial abuse', label: 'Spam or commercial abuse' },
  { value: 'Temporary user request', label: 'Temporary user request' },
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
  const { users, restrictUser, restoreUser } = useAdmin();

  const user = users.find((u) => u.id === userId) ?? users[0];
  const [actionReason, setActionReason] = useState('Account security review');
  const [internalNote, setInternalNote] = useState(
    'Temporary restriction during a review of an account security concern.',
  );
  const [restrictModalOpen, setRestrictModalOpen] = useState(false);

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

  const handleConfirmRestrict = (reason: string) => {
    restrictUser(user.id, reason);
    setRestrictModalOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="User account"
        subtitle={`Users / ${user.id} · Joined ${user.joinedAt}`}
        backTo="/users"
        backLabel="Back to users"
      />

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
              <h2 className="text-[1.5rem] font-bold text-text tracking-[-0.015em]">
                {user.name}
              </h2>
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
            tone={user.status === 'Active' ? 'primary' : 'warning'}
            className="min-w-[132px] justify-start px-4 py-2"
          >
            {user.status}
          </Badge>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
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
              {user.recentActivity.map((item) => (
                <li key={`${item.title}-${item.subtitle}`} className="py-4 first:pt-1 last:pb-1">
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

        {/* Right column */}
        <Card padding="lg">
          <h2 className="text-[1.125rem] font-bold text-text">Account access</h2>
          <p className="text-small text-secondary mt-2 leading-relaxed">
            Restrict only when necessary. Record a reason and notify the user of the decision.
          </p>

          <div className="space-y-4 mt-5">
            <SelectInput
              label="Action reason"
              value={actionReason}
              onChange={(e) => setActionReason(e.target.value)}
              options={ACTION_REASONS}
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
                variant="primary"
                size="lg"
                fullWidth
                onClick={() => setRestrictModalOpen(true)}
              >
                Restrict account
              </Button>
            ) : (
              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={() => restoreUser(user.id)}
              >
                Restore account access
              </Button>
            )}
          </div>
        </Card>
      </div>

      {/* Confirm restrict user modal (Figma 7:124) */}
      <ConfirmModal
        open={restrictModalOpen}
        title="Restrict this account?"
        description={`${user.name} will not be able to post while the account security review is in progress.`}
        reasonLabel="Reason for this action"
        defaultReason={`${actionReason} · Temporary restriction`}
        confirmLabel="Restrict account"
        onCancel={() => setRestrictModalOpen(false)}
        onConfirm={handleConfirmRestrict}
      />
    </div>
  );
}
