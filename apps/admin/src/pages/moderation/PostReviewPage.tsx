import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Star } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  ConfirmModal,
  PageHeader,
  SelectInput,
  StateCard,
  TextArea,
} from '../../design-system';
import { useAdmin } from '../../store/AdminContext';

const POLICY_REASONS = [
  { value: 'Spam or unrelated promotion', label: 'Spam or unrelated promotion' },
  { value: 'Misleading place information', label: 'Misleading place information' },
  { value: 'Personal or private information', label: 'Personal or private information' },
  { value: 'Duplicate submission', label: 'Duplicate submission' },
  { value: 'Harassment or abusive language', label: 'Harassment or abusive language' },
];

export default function PostReviewPage() {
  const { reportId } = useParams<{ reportId: string }>();
  const navigate = useNavigate();
  const { reports, removeReport, keepReport } = useAdmin();

  const report = reports.find((r) => r.id === reportId) ?? reports[0];

  const [policyReason, setPolicyReason] = useState(
    report?.defaultPolicyReason ?? 'Spam or unrelated promotion',
  );
  const [decisionNote, setDecisionNote] = useState(
    report?.defaultDecisionNote ?? '',
  );
  const [removeModalOpen, setRemoveModalOpen] = useState(false);

  if (!report) {
    return (
      <StateCard
        eyebrow="Moderation · Not found"
        title="Report not found."
        description="This report may have been archived or removed from the queue."
        actionLabel="Back to reports"
        actionTo="/moderation"
      />
    );
  }

  const handleConfirmRemove = (modalReason: string) => {
    removeReport(report.id, modalReason);
    setRemoveModalOpen(false);
    navigate('/moderation');
  };

  const handleKeepPost = () => {
    keepReport(report.id, decisionNote || 'No violation found');
    navigate('/moderation');
  };

  return (
    <div>
      <PageHeader
        title="Review reported post"
        subtitle={`Moderation / Report ${report.id} · Submitted ${report.submittedAt}`}
        backTo="/moderation"
        backLabel="Back to reports"
      />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
        {/* Left main column */}
        <div className="space-y-6">
          <Card padding="lg">
            <h2 className="text-[1.125rem] font-bold text-text">Reported experience</h2>
            <h3 className="text-[1.5rem] font-bold text-text mt-3 tracking-[-0.015em]">
              {report.title}
            </h3>
            <p className="text-small text-secondary mt-1.5">
              {report.authorName} · {report.placeName} · Posted {report.postedAt}
            </p>

            <div className="mt-5 overflow-hidden rounded-2xl border border-border-subtle">
              <img
                src={report.photoUrl}
                alt={`Photo attached to ${report.placeName} experience`}
                className="w-full h-[260px] sm:h-[300px] object-cover block"
              />
            </div>

            <p className="text-body text-text mt-5 leading-relaxed">{report.body}</p>

            <p className="text-small text-secondary mt-5">
              Public post · {report.photoCount} {report.photoCount === 1 ? 'photo' : 'photos'} ·{' '}
              {report.reportCount} {report.reportCount === 1 ? 'report' : 'reports'}
            </p>
          </Card>

          <Card padding="lg">
            <h2 className="text-[1.125rem] font-bold text-text">Why this was reported</h2>
            <p className="text-small sm:text-body font-semibold text-text mt-4">
              {report.reason} · Reported by {report.reportedBy}
            </p>
            <p className="text-body text-secondary mt-3 leading-relaxed">
              {report.reporterQuote}
            </p>
            <p className="text-small text-secondary mt-5">
              Review the context before taking action. Reports alone do not prove a violation.
            </p>
          </Card>
        </div>

        {/* Right sidebar column */}
        <div className="space-y-6">
          {/* Place summary card */}
          <Card padding="none" className="overflow-hidden">
            <img
              src={report.photoUrl}
              alt={report.placeName}
              className="w-full h-[180px] object-cover block"
            />
            <div className="p-5">
              <h2 className="text-[1.125rem] font-bold text-text">{report.placeName}</h2>
              <div className="flex items-center gap-1.5 text-small text-secondary mt-2">
                <Star size={14} className="fill-secondary text-secondary" aria-hidden="true" />
                <span>
                  {report.placeRating} ({report.placeReviews}) · {report.placeDistance}
                </span>
              </div>
              <p className="text-small text-secondary mt-1.5">
                {report.placePrice} · {report.placeCategory}
              </p>
              <p className="text-small font-medium text-positive mt-2">
                {report.placeHoursStatus}
              </p>
            </div>
          </Card>

          {/* Decision card */}
          <Card padding="lg">
            <h2 className="text-[1.125rem] font-bold text-text">Your decision</h2>
            <div className="mt-3">
              <Badge
                tone={
                  report.status === 'Needs review'
                    ? 'primary'
                    : report.status === 'Removed'
                      ? 'danger'
                      : 'positive'
                }
              >
                {report.status}
              </Badge>
            </div>

            <div className="space-y-4 mt-5">
              <SelectInput
                label="Policy reason"
                value={policyReason}
                onChange={(e) => setPolicyReason(e.target.value)}
                options={POLICY_REASONS}
              />

              <TextArea
                label="Decision note"
                value={decisionNote}
                onChange={(e) => setDecisionNote(e.target.value)}
                rows={3}
                surface="canvas"
              />
            </div>

            <div className="space-y-3 mt-6">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={() => setRemoveModalOpen(true)}
              >
                Remove post
              </Button>
              <Button variant="secondary" size="lg" fullWidth onClick={handleKeepPost}>
                Keep post
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Confirm remove post modal (Figma 7:122) */}
      <ConfirmModal
        open={removeModalOpen}
        title="Remove this post?"
        description="The post will no longer be visible to users. The author will receive the reason and can appeal."
        reasonLabel="Reason for this action"
        defaultReason={policyReason}
        confirmLabel="Remove post"
        onCancel={() => setRemoveModalOpen(false)}
        onConfirm={handleConfirmRemove}
      />
    </div>
  );
}
