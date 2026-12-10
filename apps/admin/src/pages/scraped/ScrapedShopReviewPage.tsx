import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, ExternalLink, GitMerge, Save } from 'lucide-react';
import {
  Badge,
  Button,
  CalloutBanner,
  Card,
  ConfirmModal,
  PageHeader,
  PlacesMap,
  RANK_TIER_ORDER,
  SelectInput,
  StateCard,
  TextArea,
  TextInput,
} from '../../design-system';
import type { AdminPlace, RankTier } from '../../data/mockAdminData';
import { useAdmin } from '../../store/AdminContext';
import { SourcePlatformBadge } from './components/SourcePlatformBadge';
import { DuplicateMergeModal } from './components/DuplicateMergeModal';

const TIER_OPTIONS = RANK_TIER_ORDER.map((t) => ({ value: t, label: t }));

export default function ScrapedShopReviewPage() {
  const { scrapedId } = useParams<{ scrapedId: string }>();
  const navigate = useNavigate();
  const {
    scrapedShops,
    managedShops,
    categories,
    updateScrapedShop,
    approveScrapedShop,
    mergeScrapedShop,
    rejectScrapedShop,
  } = useAdmin();

  const item = scrapedShops.find((s) => s.id === scrapedId) ?? scrapedShops[0];

  const nextPending = useMemo(
    () =>
      scrapedShops.find(
        (s) => s.id !== item?.id && s.status === 'Pending review',
      ),
    [scrapedShops, item?.id],
  );

  const [name, setName] = useState(item?.name ?? '');
  const [category, setCategory] = useState(item?.category ?? 'Cafe');
  const [suggestedTier, setSuggestedTier] = useState<RankTier>(
    item?.suggestedTier ?? 'Silver',
  );
  const [ownerName, setOwnerName] = useState(item?.ownerName ?? '');
  const [locationLabel, setLocationLabel] = useState(item?.locationLabel ?? '');
  const [hours, setHours] = useState(item?.hours ?? '');
  const [phone, setPhone] = useState(item?.phone ?? '');
  const [priceRange, setPriceRange] = useState(item?.priceRange ?? '');
  const [latInput, setLatInput] = useState(String(item?.lat ?? 13.6122));
  const [lngInput, setLngInput] = useState(String(item?.lng ?? 100.8375));
  const [description, setDescription] = useState(item?.description ?? '');

  const [mergeModalOpen, setMergeModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);

  useEffect(() => {
    if (!item) return;
    setName(item.name);
    setCategory(item.category);
    setSuggestedTier(item.suggestedTier);
    setOwnerName(item.ownerName);
    setLocationLabel(item.locationLabel);
    setHours(item.hours);
    setPhone(item.phone);
    setPriceRange(item.priceRange);
    setLatInput(String(item.lat));
    setLngInput(String(item.lng));
    setDescription(item.description);
  }, [item?.id]);

  if (!item) {
    return (
      <StateCard
        eyebrow="Scraped queue · Not found"
        title="Scraped candidate not found."
        description="This scraped shop record may have been removed."
        actionLabel="Back to scraped queue"
        actionTo="/scraped-shops"
      />
    );
  }

  const parsedLat = Number.isFinite(Number(latInput)) ? Number(latInput) : item.lat;
  const parsedLng = Number.isFinite(Number(lngInput)) ? Number(lngInput) : item.lng;

  const matchedExistingShop = item.duplicateMatch
    ? managedShops.find((m) => m.id === item.duplicateMatch?.targetShopId)
    : undefined;

  const categoryOptions = categories.map((c) => ({ value: c.name, label: c.name }));

  const currentEdits = {
    name: name.trim() || item.name,
    category,
    suggestedTier,
    ownerName: ownerName.trim() || item.ownerName,
    locationLabel: locationLabel.trim() || item.locationLabel,
    hours: hours.trim() || item.hours,
    phone: phone.trim() || item.phone,
    priceRange: priceRange.trim() || item.priceRange,
    lat: parsedLat,
    lng: parsedLng,
    description: description.trim() || item.description,
  };

  const handleSaveEdits = () => {
    updateScrapedShop(item.id, currentEdits);
  };

  const handleApprove = () => {
    approveScrapedShop(item.id, currentEdits);
    if (nextPending) {
      navigate(`/scraped-shops/${nextPending.id}`);
    } else {
      navigate('/scraped-shops');
    }
  };

  const handleMergeConfirm = (
    targetShopId: string,
    mergedFields: Partial<AdminPlace>,
    note: string,
  ) => {
    mergeScrapedShop(item.id, targetShopId, mergedFields, note);
    setMergeModalOpen(false);
    if (nextPending) {
      navigate(`/scraped-shops/${nextPending.id}`);
    } else {
      navigate('/scraped-shops');
    }
  };

  const handleRejectConfirm = (reason: string) => {
    rejectScrapedShop(item.id, reason);
    setRejectModalOpen(false);
    if (nextPending) {
      navigate(`/scraped-shops/${nextPending.id}`);
    } else {
      navigate('/scraped-shops');
    }
  };

  const mapPins = [
    {
      id: item.id,
      name: `${name.trim() || item.name} (Scraped)`,
      tier: suggestedTier,
      lat: parsedLat,
      lng: parsedLng,
      status: 'Pending review' as const,
    },
    ...(matchedExistingShop
      ? [
          {
            id: matchedExistingShop.id,
            name: `${matchedExistingShop.name} (Existing)`,
            tier: matchedExistingShop.tier,
            lat: matchedExistingShop.lat,
            lng: matchedExistingShop.lng,
            status: 'Published' as const,
          },
        ]
      : []),
  ];

  return (
    <div>
      <PageHeader
        title="Review scraped shop"
        subtitle={`Scraped queue / ${item.id} · Collected ${item.scrapedAt}`}
        backTo="/scraped-shops"
        backLabel="Back to scraped queue"
        meta={
          nextPending && (
            <Button
              to={`/scraped-shops/${nextPending.id}`}
              variant="secondary"
              size="md"
              rightIcon={<ArrowRight size={15} aria-hidden="true" />}
            >
              Next pending
            </Button>
          )
        }
      />

      {item.duplicateMatch && item.status === 'Pending review' && (
        <CalloutBanner
          tone="warning"
          className="mb-6"
          title={`Possible duplicate of ${item.duplicateMatch.targetShopName} (${item.duplicateMatch.confidence}% match)`}
          description={item.duplicateMatch.reasons.join(' · ')}
          rightContent={
            <Button
              variant="primary"
              size="sm"
              leftIcon={<GitMerge size={14} aria-hidden="true" />}
              onClick={() => setMergeModalOpen(true)}
            >
              Compare & merge
            </Button>
          }
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
        {/* Left column: Editable fields + Map comparison + Raw source */}
        <div className="space-y-6">
          <Card padding="lg">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-[1.125rem] font-bold text-text">
                  Clean & edit scraped details
                </h2>
                <p className="text-small text-secondary mt-0.5">
                  Refine scraped fields before approving or merging into the directory.
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Save size={14} aria-hidden="true" />}
                onClick={handleSaveEdits}
              >
                Save edits
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                label="Shop name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <SelectInput
                label="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                options={categoryOptions}
              />
              <SelectInput
                label="Suggested ranking tier"
                value={suggestedTier}
                onChange={(e) => setSuggestedTier(e.target.value as RankTier)}
                options={TIER_OPTIONS}
              />
              <TextInput
                label="Owner / contact name"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
              />
              <TextInput
                label="Location label"
                value={locationLabel}
                onChange={(e) => setLocationLabel(e.target.value)}
              />
              <TextInput
                label="Opening hours"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
              />
              <TextInput
                label="Phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <TextInput
                label="Price range"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
              />
              <TextInput
                label="Latitude"
                value={latInput}
                onChange={(e) => setLatInput(e.target.value)}
              />
              <TextInput
                label="Longitude"
                value={lngInput}
                onChange={(e) => setLngInput(e.target.value)}
              />
            </div>

            <div className="mt-4">
              <TextArea
                label="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                surface="white"
              />
            </div>
          </Card>

          <Card padding="lg">
            <h2 className="text-[1.125rem] font-bold text-text mb-1">
              Location & proximity check
            </h2>
            <p className="text-small text-secondary mb-4">
              {matchedExistingShop
                ? `Comparing scraped pin against existing listing “${matchedExistingShop.name}”.`
                : 'Verify this pin is accurately placed around ABAC Suvarnabhumi.'}
            </p>
            <PlacesMap
              pins={mapPins}
              selectedId={item.id}
              center={{ lat: parsedLat, lng: parsedLng }}
              zoom={16}
              heightClassName="h-[260px]"
              showStyleToggle={false}
              ariaLabel={`Map comparison for ${item.name}`}
            />
          </Card>

          <Card padding="lg">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[1.125rem] font-bold text-text">Raw scraped source</h2>
              <SourcePlatformBadge source={item.source} size="md" />
            </div>
            <div className="mt-3 text-small text-secondary flex flex-wrap items-center gap-2">
              <span className="font-medium text-text">{item.sourceHandle}</span>
              <span>·</span>
              <a
                href={item.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-primary hover:underline font-medium"
              >
                <span>Open source URL</span>
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            </div>
            <div className="mt-4 rounded-xl bg-canvas p-4 text-small text-secondary leading-relaxed font-mono text-xs">
              {item.rawSnippet}
            </div>
          </Card>
        </div>

        {/* Right column: Preview + Decision */}
        <div className="space-y-6">
          <Card padding="none" className="overflow-hidden">
            <img
              src={item.coverUrl}
              alt={item.name}
              className="w-full h-[180px] object-cover block"
            />
            <div className="p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <SourcePlatformBadge source={item.source} />
                <Badge
                  tone={
                    item.status === 'Pending review'
                      ? 'primary'
                      : item.status === 'Approved' || item.status === 'Merged'
                        ? 'positive'
                        : 'danger'
                  }
                >
                  {item.status}
                </Badge>
              </div>
              <div className="text-small text-secondary">
                Extraction confidence:{' '}
                <strong className="text-text font-semibold">
                  {item.confidenceScore}%
                </strong>
              </div>
            </div>
          </Card>

          <Card padding="lg">
            <h2 className="text-[1.125rem] font-bold text-text">Review decision</h2>
            <p className="text-small text-secondary mt-1.5 leading-relaxed">
              Approve as a new listing, merge into an existing shop to avoid duplicates, or
              discard invalid scrapes.
            </p>

            <div className="space-y-3 mt-6">
              <Button variant="primary" size="lg" fullWidth onClick={handleApprove}>
                Approve & publish
              </Button>
              <Button
                variant="secondary"
                size="lg"
                fullWidth
                leftIcon={<GitMerge size={16} aria-hidden="true" />}
                onClick={() => setMergeModalOpen(true)}
              >
                Merge with existing shop
              </Button>
              <Button
                variant="muted"
                size="md"
                fullWidth
                onClick={() => setRejectModalOpen(true)}
              >
                Reject / discard
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <DuplicateMergeModal
        open={mergeModalOpen}
        scraped={{ ...item, ...currentEdits }}
        managedShops={managedShops}
        onClose={() => setMergeModalOpen(false)}
        onConfirmMerge={handleMergeConfirm}
      />

      <ConfirmModal
        open={rejectModalOpen}
        title={`Discard ${item.name}?`}
        description="This scraped candidate will be marked Rejected and will not be published to U-ABAC."
        reasonLabel="Reason for discarding"
        defaultReason="Duplicate, out of campus service area, or not a valid business listing."
        confirmLabel="Reject candidate"
        confirmVariant="danger"
        onCancel={() => setRejectModalOpen(false)}
        onConfirm={handleRejectConfirm}
      />
    </div>
  );
}
