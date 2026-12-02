import { PageHeader, StateCard } from '../../design-system';
import { useAdmin } from '../../store/AdminContext';

/**
 * Reference & QA view for all 6 Admin Design System feedback/recovery states
 * matching Figma `U-ABAC / Admin / Admin states` (7:110).
 */
export default function AdminStatesPage() {
  const { showToast } = useAdmin();

  return (
    <div>
      <PageHeader
        title="Admin states & recovery"
        subtitle="Clear feedback for queues, searches, permissions, loading, and failed changes."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StateCard
          kind="empty"
          eyebrow="Moderation · Empty"
          title="You’re all caught up."
          description="No reports are waiting for review. New reports will appear here."
          actionLabel="Back to overview"
          actionTo="/"
        />

        <StateCard
          kind="no-results"
          eyebrow="Search · No results"
          title="No matching users."
          description="Try a different name, email address, or clear the current filters."
          actionLabel="Clear filters"
          onAction={() => showToast('Filters cleared.')}
        />

        <StateCard
          kind="loading"
          eyebrow="Queue · Loading"
          title="Gathering the latest reports..."
          description="Keep the current filters while the queue refreshes."
          actionLabel="Loading..."
        />

        <StateCard
          kind="error"
          eyebrow="Network · Error"
          title="Couldn’t load applications."
          description="Check your connection and try again. Your last review has not been lost."
          actionLabel="Try again"
          onAction={() => showToast('Retrying application load...')}
        />

        <StateCard
          kind="permission-denied"
          eyebrow="Access · Permission denied"
          title="You don’t have access here."
          description="Ask a workspace admin to update your permissions. Your account is safe."
          actionLabel="Back to overview"
          actionTo="/"
        />

        <StateCard
          kind="save-failed"
          eyebrow="Settings · Save failed"
          title="Your changes haven’t been saved."
          description="Keep this page open and try again. Your choices are still here."
          actionLabel="Retry save"
          onAction={() => showToast('Retrying settings save...')}
        />
      </div>
    </div>
  );
}
