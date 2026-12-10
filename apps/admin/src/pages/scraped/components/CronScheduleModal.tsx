import { useEffect, useState } from 'react';
import { Clock, Play } from 'lucide-react';
import type {
  CronScheduleMode,
  ScrapeSource,
  ScraperJobConfig,
} from '../../../data/mockAdminData';
import {
  Badge,
  Button,
  FormModal,
  SelectInput,
  Switch,
  TextInput,
} from '../../../design-system';
import { useAdmin } from '../../../store/AdminContext';
import { SourcePlatformBadge } from './SourcePlatformBadge';

export interface CronScheduleModalProps {
  open: boolean;
  onClose: () => void;
}

const SCHEDULE_MODE_OPTIONS: Array<{ value: CronScheduleMode; label: string }> = [
  { value: 'hourly', label: 'Every 1 hour' },
  { value: 'every_6h', label: 'Every 6 hours' },
  { value: 'every_12h', label: 'Every 12 hours' },
  { value: 'daily', label: 'Daily at specific time' },
  { value: 'weekly', label: 'Weekly on specific day' },
  { value: 'custom', label: 'Custom cron expression' },
];

const DAY_OF_WEEK_OPTIONS = [
  { value: '1', label: 'Monday' },
  { value: '2', label: 'Tuesday' },
  { value: '3', label: 'Wednesday' },
  { value: '4', label: 'Thursday' },
  { value: '5', label: 'Friday' },
  { value: '6', label: 'Saturday' },
  { value: '0', label: 'Sunday' },
];

const DAY_LABELS: Record<string, string> = {
  '0': 'Sun',
  '1': 'Mon',
  '2': 'Tue',
  '3': 'Wed',
  '4': 'Thu',
  '5': 'Fri',
  '6': 'Sat',
};

function computeCronExpression(
  mode: CronScheduleMode,
  runTime: string,
  dayOfWeek: string,
  customCron: string,
): string {
  const [hourStr = '02', minStr = '00'] = runTime.split(':');
  const h = Number.isFinite(Number(hourStr)) ? Number(hourStr) : 2;
  const m = Number.isFinite(Number(minStr)) ? Number(minStr) : 0;

  switch (mode) {
    case 'hourly':
      return '0 * * * *';
    case 'every_6h':
      return `${m} */6 * * *`;
    case 'every_12h':
      return `${m} */12 * * *`;
    case 'daily':
      return `${m} ${h} * * *`;
    case 'weekly':
      return `${m} ${h} * * ${dayOfWeek}`;
    case 'custom':
      return customCron.trim();
  }
}

function describeSchedule(job: ScraperJobConfig): string {
  if (!job.enabled) return 'Paused — will not run automatically';
  switch (job.scheduleMode) {
    case 'hourly':
      return 'Runs every hour on the hour (ICT)';
    case 'every_6h':
      return 'Runs every 6 hours (ICT)';
    case 'every_12h':
      return 'Runs every 12 hours (ICT)';
    case 'daily':
      return `Runs daily at ${job.runTime} ICT`;
    case 'weekly':
      return `Runs weekly on ${DAY_LABELS[job.dayOfWeek] ?? 'Mon'} at ${job.runTime} ICT`;
    case 'custom':
      return `Custom cron: ${job.cronExpression} (Asia/Bangkok)`;
  }
}

function computeNextRunLabel(job: ScraperJobConfig): string {
  if (!job.enabled) return 'Paused';
  switch (job.scheduleMode) {
    case 'hourly':
      return 'In ~45 mins · ICT';
    case 'every_6h':
      return 'Today · +6h ICT';
    case 'every_12h':
      return 'Today · +12h ICT';
    case 'daily':
      return `Tomorrow · ${job.runTime} ICT`;
    case 'weekly':
      return `Next ${DAY_LABELS[job.dayOfWeek] ?? 'Mon'} · ${job.runTime} ICT`;
    case 'custom':
      return `Scheduled (${job.cronExpression})`;
  }
}

function isValidFiveFieldCron(expr: string): boolean {
  const parts = expr.trim().split(/\s+/);
  return parts.length === 5 && parts.every((p) => /^[\d*,/-]+$/.test(p));
}

export function CronScheduleModal({ open, onClose }: CronScheduleModalProps) {
  const { scraperJobs, updateScraperJob, runScraperJobNow } = useAdmin();
  const [drafts, setDrafts] = useState<Record<ScrapeSource, ScraperJobConfig>>(() =>
    Object.fromEntries(scraperJobs.map((j) => [j.source, j])) as Record<
      ScrapeSource,
      ScraperJobConfig
    >,
  );
  const [cronErrors, setCronErrors] = useState<Partial<Record<ScrapeSource, string>>>({});

  useEffect(() => {
    if (open) {
      setDrafts(
        Object.fromEntries(scraperJobs.map((j) => [j.source, j])) as Record<
          ScrapeSource,
          ScraperJobConfig
        >,
      );
      setCronErrors({});
    }
  }, [open, scraperJobs]);

  const updateDraft = (source: ScrapeSource, patch: Partial<ScraperJobConfig>) => {
    setDrafts((prev) => {
      const current = prev[source];
      const next: ScraperJobConfig = { ...current, ...patch };
      if (
        patch.scheduleMode !== undefined ||
        patch.runTime !== undefined ||
        patch.dayOfWeek !== undefined
      ) {
        if (next.scheduleMode !== 'custom') {
          next.cronExpression = computeCronExpression(
            next.scheduleMode,
            next.runTime,
            next.dayOfWeek,
            next.cronExpression,
          );
        }
      }
      next.nextRunAt = computeNextRunLabel(next);
      return { ...prev, [source]: next };
    });
    setCronErrors((prev) => ({ ...prev, [source]: undefined }));
  };

  const handleSaveJob = (source: ScrapeSource) => {
    const job = drafts[source];
    if (job.scheduleMode === 'custom' && !isValidFiveFieldCron(job.cronExpression)) {
      setCronErrors((prev) => ({
        ...prev,
        [source]: 'Enter a valid 5-field cron expression (e.g. 0 */4 * * *).',
      }));
      return;
    }
    updateScraperJob(source, job);
  };

  return (
    <FormModal
      open={open}
      title="Scraper cron schedules"
      description="Control automated discovery jobs for Google Maps, Facebook, Instagram, and TikTok (Asia/Bangkok · UTC+7)."
      onClose={onClose}
    >
      <div className="space-y-5">
        {scraperJobs.map((original) => {
          const job = drafts[original.source] ?? original;
          const isDirty = JSON.stringify(job) !== JSON.stringify(original);

          return (
            <div
              key={job.source}
              className="rounded-2xl border border-border bg-canvas/60 p-4 sm:p-5 space-y-4"
            >
              {/* Top row: Platform + Status + Toggle + Run now */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <SourcePlatformBadge source={job.source} size="md" />
                  <Badge tone={job.enabled ? 'positive' : 'neutral'}>
                    {job.enabled ? 'Active' : 'Paused'}
                  </Badge>
                  <code className="rounded-lg bg-surface px-2 py-1 text-xs font-mono text-secondary border border-border-subtle">
                    {job.cronExpression}
                  </code>
                </div>

                <div className="flex items-center gap-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<Play size={13} aria-hidden="true" />}
                    onClick={() => runScraperJobNow(job.source)}
                  >
                    Run now
                  </Button>
                  <Switch
                    checked={job.enabled}
                    onChange={(enabled) => updateDraft(job.source, { enabled })}
                    label={`Toggle ${job.label} scraper`}
                  />
                </div>
              </div>

              {/* Schedule controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <SelectInput
                  label="Schedule frequency"
                  value={job.scheduleMode}
                  onChange={(e) =>
                    updateDraft(job.source, {
                      scheduleMode: e.target.value as CronScheduleMode,
                    })
                  }
                  options={SCHEDULE_MODE_OPTIONS}
                />

                {(job.scheduleMode === 'daily' || job.scheduleMode === 'weekly') && (
                  <TextInput
                    label="Run time (ICT)"
                    type="time"
                    value={job.runTime}
                    onChange={(e) =>
                      updateDraft(job.source, { runTime: e.target.value })
                    }
                  />
                )}

                {job.scheduleMode === 'weekly' && (
                  <SelectInput
                    label="Day of week"
                    value={job.dayOfWeek}
                    onChange={(e) =>
                      updateDraft(job.source, { dayOfWeek: e.target.value })
                    }
                    options={DAY_OF_WEEK_OPTIONS}
                  />
                )}

                {job.scheduleMode === 'custom' && (
                  <TextInput
                    label="5-field cron expression"
                    placeholder="e.g. 0 */4 * * *"
                    value={job.cronExpression}
                    onChange={(e) =>
                      updateDraft(job.source, { cronExpression: e.target.value })
                    }
                    error={cronErrors[job.source]}
                  />
                )}

                {job.source === 'google_maps' ? (
                  <SelectInput
                    label="ABAC geofence radius"
                    value={String(job.radiusKm ?? 3)}
                    onChange={(e) =>
                      updateDraft(job.source, { radiusKm: Number(e.target.value) })
                    }
                    options={[
                      { value: '1', label: '1 km radius' },
                      { value: '3', label: '3 km radius (Recommended)' },
                      { value: '5', label: '5 km radius' },
                    ]}
                  />
                ) : (
                  <TextInput
                    label="Tracked hashtags / keywords"
                    value={job.keywords ?? ''}
                    onChange={(e) =>
                      updateDraft(job.source, { keywords: e.target.value })
                    }
                    containerClassName={
                      job.scheduleMode === 'hourly' ||
                      job.scheduleMode === 'every_6h' ||
                      job.scheduleMode === 'every_12h'
                        ? ''
                        : 'sm:col-span-2'
                    }
                  />
                )}
              </div>

              {/* Footer summary + Save button */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border-subtle text-xs text-secondary">
                <div className="flex flex-wrap items-center gap-2">
                  <Clock size={13} aria-hidden="true" />
                  <span className="font-medium text-text">{describeSchedule(job)}</span>
                  <span>·</span>
                  <span>Last run: {original.lastRunAt}</span>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  disabled={!isDirty}
                  onClick={() => handleSaveJob(job.source)}
                >
                  Save schedule
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex justify-end">
        <Button variant="secondary" size="md" onClick={onClose}>
          Close
        </Button>
      </div>
    </FormModal>
  );
}
