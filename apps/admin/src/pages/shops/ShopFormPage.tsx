import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Badge,
  Button,
  Card,
  ConfirmModal,
  PageHeader,
  PlacesMap,
  RANK_TIER_ORDER,
  SelectInput,
  StateCard,
  TextArea,
  TextInput,
  TierBadge,
  cn,
} from '../../design-system';
import { ABAC_CAMPUS_CENTER, type RankTier } from '../../data/mockAdminData';
import { useAdmin } from '../../store/AdminContext';

const COVER_PRESETS = [
  { label: 'Café / Interior', url: '/images/bean-bloom-cover.png' },
  { label: 'Food / Restaurant', url: '/images/reported-post-photo.png' },
];

const TIER_OPTIONS = RANK_TIER_ORDER.map((t) => ({ value: t, label: t }));

export default function ShopFormPage() {
  const { shopId } = useParams<{ shopId: string }>();
  const navigate = useNavigate();
  const {
    managedShops,
    categories,
    createShop,
    updateShop,
    deactivateShop,
    reactivateShop,
  } = useAdmin();

  const isEditMode = Boolean(shopId);
  const existingShop = useMemo(
    () => (shopId ? managedShops.find((s) => s.id === shopId) : undefined),
    [managedShops, shopId],
  );

  const [name, setName] = useState(existingShop?.name ?? '');
  const [category, setCategory] = useState(
    existingShop?.category ?? categories[0]?.name ?? 'Cafe',
  );
  const [tier, setTier] = useState<RankTier>(existingShop?.tier ?? 'Silver');
  const [ownerName, setOwnerName] = useState(existingShop?.ownerName ?? '');
  const [priceRange, setPriceRange] = useState(existingShop?.priceRange ?? '฿80–160');
  const [distanceLabel, setDistanceLabel] = useState(
    existingShop?.distanceLabel ?? '500 m',
  );
  const [locationLabel, setLocationLabel] = useState(
    existingShop?.locationLabel ?? 'Bang Bo · Near Soi ABAC',
  );
  const [hours, setHours] = useState(existingShop?.hours ?? 'Daily · 08:00–20:00');
  const [phone, setPhone] = useState(existingShop?.phone ?? '02 000 0000');
  const [latInput, setLatInput] = useState(
    String(existingShop?.lat ?? ABAC_CAMPUS_CENTER.lat + 0.0012),
  );
  const [lngInput, setLngInput] = useState(
    String(existingShop?.lng ?? ABAC_CAMPUS_CENTER.lng + 0.0014),
  );
  const [description, setDescription] = useState(existingShop?.description ?? '');
  const [amenitiesText, setAmenitiesText] = useState(
    existingShop?.amenities.join(', ') ?? 'Wi-Fi, A/C, Takeaway',
  );
  const [coverUrl, setCoverUrl] = useState(
    existingShop?.coverUrl ?? COVER_PRESETS[0].url,
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deactivateModalOpen, setDeactivateModalOpen] = useState(false);

  if (isEditMode && !existingShop) {
    return (
      <StateCard
        eyebrow="Shops · Not found"
        title="Shop not found."
        description="The requested shop could not be found in the managed directory."
        actionLabel="Back to shops"
        actionTo="/shops"
      />
    );
  }

  const parsedLat = Number.isFinite(Number(latInput))
    ? Number(latInput)
    : ABAC_CAMPUS_CENTER.lat;
  const parsedLng = Number.isFinite(Number(lngInput))
    ? Number(lngInput)
    : ABAC_CAMPUS_CENTER.lng;

  const categoryOptions = categories.map((c) => ({ value: c.name, label: c.name }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = 'Shop name is required.';
    if (!ownerName.trim()) nextErrors.ownerName = 'Owner name is required.';
    if (!locationLabel.trim()) nextErrors.locationLabel = 'Location label is required.';
    if (!Number.isFinite(Number(latInput)) || !Number.isFinite(Number(lngInput))) {
      nextErrors.coords = 'Enter valid numeric latitude and longitude values.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const amenities = amenitiesText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const payload = {
      name: name.trim(),
      category,
      tier,
      ownerName: ownerName.trim(),
      priceRange: priceRange.trim() || '฿80–160',
      distanceLabel: distanceLabel.trim() || '500 m',
      locationLabel: locationLabel.trim(),
      lat: parsedLat,
      lng: parsedLng,
      hours: hours.trim() || 'Daily · 09:00–20:00',
      phone: phone.trim() || '02 000 0000',
      description:
        description.trim() ||
        'Local place near ABAC Suvarnabhumi verified by the community operations team.',
      amenities,
      coverUrl,
    };

    if (isEditMode && existingShop) {
      updateShop(existingShop.id, payload);
    } else {
      createShop(payload);
    }
    navigate('/shops');
  };

  return (
    <form onSubmit={handleSubmit}>
      <PageHeader
        title={isEditMode ? `Edit ${existingShop?.name}` : 'Add new shop'}
        subtitle={
          isEditMode
            ? `Shops / ${existingShop?.id} · Update details, category, ranking tier, or availability.`
            : 'Create a verified local place directly in the U-ABAC directory.'
        }
        backTo="/shops"
        backLabel="Back to shops"
      />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
        {/* Left main form column */}
        <div className="space-y-6">
          <Card padding="lg">
            <h2 className="text-[1.125rem] font-bold text-text mb-5">Basic details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <TextInput
                label="Shop name"
                placeholder="e.g. Lakeview Matcha Bar"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrors((prev) => ({ ...prev, name: '' }));
                }}
                error={errors.name}
              />
              <SelectInput
                label="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                options={categoryOptions}
              />
              <SelectInput
                label="Ranking tier"
                value={tier}
                onChange={(e) => setTier(e.target.value as RankTier)}
                options={TIER_OPTIONS}
              />
              <TextInput
                label="Owner name"
                placeholder="e.g. Kanya W."
                value={ownerName}
                onChange={(e) => {
                  setOwnerName(e.target.value);
                  setErrors((prev) => ({ ...prev, ownerName: '' }));
                }}
                error={errors.ownerName}
              />
              <TextInput
                label="Price range"
                placeholder="e.g. ฿80–180"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
              />
              <TextInput
                label="Distance from campus"
                placeholder="e.g. 450 m"
                value={distanceLabel}
                onChange={(e) => setDistanceLabel(e.target.value)}
              />
            </div>

            <div className="mt-5">
              <TextArea
                label="Business description"
                placeholder="Describe what makes this place helpful for ABAC students..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                surface="white"
              />
            </div>
          </Card>

          <Card padding="lg">
            <h2 className="text-[1.125rem] font-bold text-text mb-5">Location & hours</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <TextInput
                label="Location label"
                placeholder="e.g. Bang Bo · Near Soi ABAC"
                value={locationLabel}
                onChange={(e) => {
                  setLocationLabel(e.target.value);
                  setErrors((prev) => ({ ...prev, locationLabel: '' }));
                }}
                error={errors.locationLabel}
              />
              <TextInput
                label="Opening hours"
                placeholder="e.g. Daily · 08:00–20:00"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
              />
              <TextInput
                label="Phone"
                placeholder="e.g. 02 000 0214"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <TextInput
                label="Amenities (comma-separated)"
                placeholder="Wi-Fi, A/C, Takeaway, Parking"
                value={amenitiesText}
                onChange={(e) => setAmenitiesText(e.target.value)}
              />
              <TextInput
                label="Latitude"
                value={latInput}
                onChange={(e) => setLatInput(e.target.value)}
                error={errors.coords}
              />
              <TextInput
                label="Longitude"
                value={lngInput}
                onChange={(e) => setLngInput(e.target.value)}
              />
            </div>

            <div className="mt-5">
              <PlacesMap
                pins={[
                  {
                    id: existingShop?.id ?? 'new-shop-preview',
                    name: name.trim() || 'New shop',
                    tier,
                    lat: parsedLat,
                    lng: parsedLng,
                    status: 'Published',
                  },
                ]}
                selectedId={existingShop?.id ?? 'new-shop-preview'}
                center={{ lat: parsedLat, lng: parsedLng }}
                zoom={16}
                heightClassName="h-[240px]"
                showStyleToggle={false}
                ariaLabel="Shop pin location preview"
              />
            </div>
          </Card>
        </div>

        {/* Right sidebar column */}
        <div className="space-y-6">
          <Card padding="lg">
            <h2 className="text-[1.125rem] font-bold text-text mb-4">Cover photo</h2>
            <div className="overflow-hidden rounded-2xl border border-border-subtle">
              <img
                src={coverUrl}
                alt="Selected shop cover preview"
                className="w-full h-[180px] object-cover block"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5 mt-4">
              {COVER_PRESETS.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => setCoverUrl(preset.url)}
                  className={cn(
                    'px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer',
                    coverUrl === preset.url
                      ? 'bg-primary-soft border-primary text-primary'
                      : 'bg-surface border-border text-secondary hover:text-text',
                  )}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </Card>

          <Card padding="lg">
            <h2 className="text-[1.125rem] font-bold text-text">Listing summary</h2>
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <TierBadge tier={tier} size="sm" />
              {isEditMode && existingShop && (
                <Badge tone={existingShop.status === 'Active' ? 'positive' : 'neutral'}>
                  {existingShop.status}
                </Badge>
              )}
            </div>

            {existingShop?.status === 'Inactive' && existingShop.deactivationReason && (
              <p className="text-xs text-secondary mt-3 bg-canvas rounded-xl p-3">
                Deactivation note: {existingShop.deactivationReason}
              </p>
            )}

            <div className="space-y-3 mt-6">
              <Button type="submit" variant="primary" size="lg" fullWidth>
                {isEditMode ? 'Save changes' : 'Create shop'}
              </Button>
              <Button to="/shops" variant="secondary" size="lg" fullWidth>
                Cancel
              </Button>
            </div>

            {isEditMode && existingShop && (
              <div className="mt-6 pt-5 border-t border-border-subtle">
                {existingShop.status === 'Active' ? (
                  <Button
                    variant="muted"
                    size="md"
                    fullWidth
                    onClick={() => setDeactivateModalOpen(true)}
                  >
                    Deactivate shop
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    size="md"
                    fullWidth
                    onClick={() => {
                      reactivateShop(existingShop.id);
                      navigate('/shops');
                    }}
                  >
                    Reactivate shop
                  </Button>
                )}
              </div>
            )}
          </Card>
        </div>
      </div>

      {existingShop && (
        <ConfirmModal
          open={deactivateModalOpen}
          title={`Deactivate ${existingShop.name}?`}
          description="This shop will be hidden from students and marked Inactive until an admin reactivates it."
          reasonLabel="Reason for deactivation"
          defaultReason="Temporarily closed or listing details under review."
          confirmLabel="Deactivate shop"
          confirmVariant="danger"
          onCancel={() => setDeactivateModalOpen(false)}
          onConfirm={(reason) => {
            deactivateShop(existingShop.id, reason);
            setDeactivateModalOpen(false);
            navigate('/shops');
          }}
        />
      )}
    </form>
  );
}
