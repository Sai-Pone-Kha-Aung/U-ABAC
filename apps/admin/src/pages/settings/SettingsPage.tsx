import { useState, type FormEvent } from 'react';
import {
  Button,
  Card,
  CardHeader,
  PageHeader,
  SelectInput,
  SettingRow,
  TextInput,
} from '../../design-system';
import type { WorkspaceSettings } from '../../data/mockAdminData';
import { useAdmin } from '../../store/AdminContext';

const CAMPUS_OPTIONS = [
  { value: 'ABAC Suvarnabhumi', label: 'ABAC Suvarnabhumi' },
  { value: 'ABAC Hua Mak', label: 'ABAC Hua Mak' },
];

const TIMEZONE_OPTIONS = [
  { value: 'Asia/Bangkok · UTC+7', label: 'Asia/Bangkok · UTC+7' },
  { value: 'UTC · UTC+0', label: 'UTC · UTC+0' },
];

const LANGUAGE_OPTIONS = [
  { value: 'English', label: 'English' },
  { value: 'Thai', label: 'Thai' },
];

export default function SettingsPage() {
  const { settings, saveSettings } = useAdmin();
  const [draft, setDraft] = useState<WorkspaceSettings>(settings);

  const updateField = <K extends keyof WorkspaceSettings>(
    key: K,
    value: WorkspaceSettings[K],
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    saveSettings(draft);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PageHeader
        title="Workspace settings"
        subtitle="Set the defaults that keep U-ABAC welcoming, secure, and consistent."
      />

      {/* General */}
      <Card padding="lg">
        <CardHeader title="General" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <TextInput
            label="Workspace name"
            value={draft.workspaceName}
            onChange={(e) => updateField('workspaceName', e.target.value)}
          />
          <SelectInput
            label="Default campus"
            value={draft.defaultCampus}
            onChange={(e) => updateField('defaultCampus', e.target.value)}
            options={CAMPUS_OPTIONS}
          />
          <SelectInput
            label="Time zone"
            value={draft.timeZone}
            onChange={(e) => updateField('timeZone', e.target.value)}
            options={TIMEZONE_OPTIONS}
          />
          <SelectInput
            label="Default language"
            value={draft.defaultLanguage}
            onChange={(e) => updateField('defaultLanguage', e.target.value)}
            options={LANGUAGE_OPTIONS}
          />
        </div>
      </Card>

      {/* Moderation policies */}
      <Card padding="lg">
        <CardHeader title="Moderation policies" className="mb-3" />
        <div className="divide-y divide-border-subtle">
          <SettingRow
            title="Review shops before publishing"
            description="New shop pages stay unpublished until an admin approves them."
            checked={draft.reviewShopsBeforePublishing}
            onChange={(v) => updateField('reviewShopsBeforePublishing', v)}
          />
          <SettingRow
            title="Notify users of moderation decisions"
            description="Send a clear explanation when a post or account is affected."
            checked={draft.notifyUsersOfModerationDecisions}
            onChange={(v) => updateField('notifyUsersOfModerationDecisions', v)}
          />
          <SettingRow
            title="Hide reported content automatically"
            description="Keep this off to require human review before hiding a post."
            checked={draft.hideReportedContentAutomatically}
            onChange={(v) => updateField('hideReportedContentAutomatically', v)}
          />
        </div>
      </Card>

      {/* Security */}
      <Card padding="lg">
        <CardHeader title="Security" className="mb-3" />
        <div className="divide-y divide-border-subtle">
          <SettingRow
            title="Require two-factor authentication for admins"
            description="Protect workspace access with an additional verification step."
            checked={draft.requireTwoFactorForAdmins}
            onChange={(v) => updateField('requireTwoFactorForAdmins', v)}
          />
          <SettingRow
            title="Send new-session security alerts"
            description="Email admins when a new browser signs in to the workspace."
            checked={draft.sendNewSessionSecurityAlerts}
            onChange={(v) => updateField('sendNewSessionSecurityAlerts', v)}
          />
        </div>
      </Card>

      {/* Notifications */}
      <Card padding="lg">
        <CardHeader title="Notifications" className="mb-3" />
        <div className="divide-y divide-border-subtle">
          <SettingRow
            title="New reported posts"
            description="Receive an email when a new moderation report arrives."
            checked={draft.notifyNewReportedPosts}
            onChange={(v) => updateField('notifyNewReportedPosts', v)}
          />
          <SettingRow
            title="New shop applications"
            description="Receive an email when a business requests approval."
            checked={draft.notifyNewShopApplications}
            onChange={(v) => updateField('notifyNewShopApplications', v)}
          />
          <SettingRow
            title="Weekly community digest"
            description="Get a weekly summary of activity and moderation workload."
            checked={draft.weeklyCommunityDigest}
            onChange={(v) => updateField('weeklyCommunityDigest', v)}
          />
        </div>
      </Card>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-4 pt-1">
        <Button type="submit" variant="primary" size="lg" className="min-w-[180px]">
          Save settings
        </Button>
        <Button to="/activity-log" variant="secondary" size="lg" className="min-w-[180px]">
          View activity log
        </Button>
      </div>

      <p className="text-small text-secondary pt-4">
        Changes affect this admin workspace. Example data · Asia/Bangkok
      </p>
    </form>
  );
}
