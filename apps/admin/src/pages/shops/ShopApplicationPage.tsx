import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  ConfirmModal,
  PageHeader,
  PlacesMap,
  StateCard,
  TierBadge,
} from '../../design-system';
import { useAdmin } from '../../store/AdminContext';

type DecisionModalMode = 'approve' | 'changes' | 'reject' | null;

export default function ShopApplicationPage() {
  const { shopId } = useParams<{ shopId: string }>();
  const navigate = useNavigate();
  const { shops, approveShop, requestShopChanges, rejectShop } = useAdmin();

  const shop = shops.find((s) => s.id === shopId) ?? shops[0];
  const [modalMode, setModalMode] = useState<DecisionModalMode>(null);

  if (!shop) {
    return (
      <StateCard
        eyebrow="Shop approvals · Not found"
        title="Application not found."
        description="This shop application may have already been archived."
        actionLabel="Back to applications"
        actionTo="/shop-approvals"
      />
    );
  }

  const handleConfirm = (note: string) => {
    if (modalMode === 'approve') {
      approveShop(shop.id, note);
    } else if (modalMode === 'changes') {
      requestShopChanges(shop.id, note);
    } else if (modalMode === 'reject') {
      rejectShop(shop.id, note);
    }
    setModalMode(null);
    navigate('/shop-approvals');
  };

  const modalConfig = {
    approve: {
      title: `Approve ${shop.name}?`,
      description: 'The page will be published and the owner will be notified.',
      reasonLabel: 'Decision note',
      defaultReason: 'Business identity, ownership, and location verified.',
      confirmLabel: 'Confirm decision',
    },
    changes: {
      title: `Request changes for ${shop.name}?`,
      description: 'The owner will be notified to update their details before resubmitting.',
      reasonLabel: 'Requested updates',
      defaultReason: 'Please confirm map pin location and storefront photo.',
      confirmLabel: 'Send request',
    },
    reject: {
      title: `Reject ${shop.name}?`,
      description: 'This application will not be published. The owner will receive your note.',
      reasonLabel: 'Reason for rejection',
      defaultReason: 'Unable to verify business ownership or campus-area location.',
      confirmLabel: 'Reject application',
    },
  };

  const activeModal = modalMode ? modalConfig[modalMode] : null;

  return (
    <div>
      <PageHeader
        title="Review shop application"
        subtitle={`Shop approvals / ${shop.id} · Submitted ${shop.submittedAt} by ${shop.ownerName}`}
        backTo="/shop-approvals"
        backLabel="Back to applications"
      />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
        {/* Left column */}
        <div className="space-y-6">
          <Card padding="lg">
            <div className="overflow-hidden rounded-2xl border border-border-subtle">
              <img
                src={shop.coverUrl}
                alt={`${shop.name} storefront`}
                className="w-full h-[250px] sm:h-[280px] object-cover block"
              />
            </div>

            <h2 className="text-[1.5rem] font-bold text-text mt-6 tracking-[-0.015em]">
              {shop.name}
            </h2>
            <p className="text-small sm:text-body text-secondary mt-1">{shop.tagline}</p>

            <div className="mt-6">
              <h3 className="text-small font-semibold text-text">Business description</h3>
              <p className="text-small sm:text-body text-secondary mt-2 leading-relaxed">
                {shop.description}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6">
              <div>
                <h3 className="text-small font-semibold text-text">Location</h3>
                <p className="text-small text-secondary mt-1.5 leading-relaxed">
                  {shop.locationLine1}
                  <br />
                  {shop.locationLine2}
                </p>
              </div>
              <div>
                <h3 className="text-small font-semibold text-text">Hours & contact</h3>
                <p className="text-small text-secondary mt-1.5 leading-relaxed">
                  {shop.hours}
                  <br />
                  {shop.phone}
                </p>
              </div>
            </div>

            <p className="text-small text-secondary mt-6 pt-5 border-t border-border-subtle">
              {shop.amenities.join(' · ')}
            </p>
          </Card>

          <Card padding="lg">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-[1.125rem] font-bold text-text">Map location preview</h2>
                <p className="text-small text-secondary mt-0.5">
                  {shop.locationLine1} · {shop.lat.toFixed(4)}, {shop.lng.toFixed(4)}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <TierBadge tier={shop.tier} size="sm" />
                <Button
                  to="/places-map"
                  variant="link"
                  rightIcon={<ArrowRight size={14} aria-hidden="true" />}
                >
                  Open map
                </Button>
              </div>
            </div>
            <PlacesMap
              pins={[
                {
                  id: shop.id,
                  name: shop.name,
                  tier: shop.tier,
                  lat: shop.lat,
                  lng: shop.lng,
                  status: shop.status === 'Approved' ? 'Published' : 'Pending review',
                },
              ]}
              selectedId={shop.id}
              center={{ lat: shop.lat, lng: shop.lng }}
              zoom={16}
              heightClassName="h-[260px]"
              ariaLabel={`Map location for ${shop.name}`}
            />
          </Card>

          <Card padding="lg">
            <h2 className="text-[1.125rem] font-bold text-text mb-4">
              Verification documents
            </h2>
            <ul className="divide-y divide-border-subtle">
              {shop.documents.map((doc) => (
                <li
                  key={doc.name}
                  className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-small font-semibold text-text">{doc.name}</div>
                    <div className="text-small text-secondary mt-0.5">{doc.meta}</div>
                  </div>
                  <Badge variant="text" tone={doc.status === 'Received' ? 'positive' : 'warning'}>
                    {doc.status}
                  </Badge>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <Card padding="lg">
            <h2 className="text-[1.125rem] font-bold text-text">Application decision</h2>
            <div className="mt-3">
              <Badge
                tone={
                  shop.status === 'Pending review'
                    ? 'primary'
                    : shop.status === 'Approved'
                      ? 'positive'
                      : shop.status === 'Changes requested'
                        ? 'warning'
                        : 'danger'
                }
              >
                {shop.status}
              </Badge>
            </div>

            <div className="mt-6">
              <h3 className="text-small font-semibold text-text mb-3">
                Verification checklist
              </h3>
              <ul className="space-y-2.5">
                {shop.checklist.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-small text-positive">
                    <Check size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 mt-7">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={() => setModalMode('approve')}
              >
                Approve shop
              </Button>
              <Button
                variant="secondary"
                size="lg"
                fullWidth
                onClick={() => setModalMode('changes')}
              >
                Request changes
              </Button>
              <Button
                variant="secondary"
                size="lg"
                fullWidth
                onClick={() => setModalMode('reject')}
              >
                Reject application
              </Button>
            </div>
          </Card>

          <Card padding="lg">
            <h2 className="text-[1.125rem] font-bold text-text">Application owner</h2>
            <p className="text-small sm:text-body font-semibold text-text mt-3">
              {shop.ownerName}
            </p>
            <p className="text-small text-secondary mt-1">{shop.ownerEmail}</p>
            <p className="text-small text-secondary mt-1">
              Ownership confirmed · {shop.submittedAt}
            </p>
          </Card>
        </div>
      </div>

      {/* Confirm approve/changes/reject modal (Figma 7:123) */}
      {activeModal && (
        <ConfirmModal
          open={modalMode !== null}
          title={activeModal.title}
          description={activeModal.description}
          reasonLabel={activeModal.reasonLabel}
          defaultReason={activeModal.defaultReason}
          confirmLabel={activeModal.confirmLabel}
          onCancel={() => setModalMode(null)}
          onConfirm={handleConfirm}
        />
      )}
    </div>
  );
}
