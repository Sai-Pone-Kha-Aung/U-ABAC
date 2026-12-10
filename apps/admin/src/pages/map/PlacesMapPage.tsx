import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, MapPin, Star } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  FilterBar,
  PageHeader,
  PlacesMap,
  RANK_TIER_CONFIG,
  RANK_TIER_ORDER,
  SelectInput,
  StateCard,
  TextInput,
  TierBadge,
  cn,
} from '../../design-system';
import type { RankTier } from '../../data/mockAdminData';
import { useAdmin } from '../../store/AdminContext';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All active & pending' },
  { value: 'Active', label: 'Active' },
  { value: 'Pending review', label: 'Pending review' },
  { value: 'Inactive', label: 'Inactive' },
];

const TIER_SELECT_OPTIONS: Array<{ value: RankTier; label: string }> = RANK_TIER_ORDER.map(
  (t) => ({ value: t, label: t }),
);

export default function PlacesMapPage() {
  const { places, categories, updatePlaceTier } = useAdmin();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [tierFilter, setTierFilter] = useState<'all' | RankTier>('all');
  const [selectedId, setSelectedId] = useState<string | null>(places[0]?.id ?? null);
  const [draftTier, setDraftTier] = useState<RankTier>(places[0]?.tier ?? 'Platinum');

  const categoryOptions = useMemo(
    () => [
      { value: 'all', label: 'All categories' },
      ...categories.map((c) => ({ value: c.name, label: c.name })),
    ],
    [categories],
  );

  const tierCounts = useMemo(() => {
    const counts: Record<RankTier, number> = {
      Platinum: 0,
      Gold: 0,
      Silver: 0,
      Bronze: 0,
    };
    places.forEach((p) => {
      counts[p.tier] += 1;
    });
    return counts;
  }, [places]);

  const filteredPlaces = useMemo(() => {
    const q = search.trim().toLowerCase();
    return places.filter((p) => {
      if (tierFilter !== 'all' && p.tier !== tierFilter) return false;
      if (category !== 'all' && p.category !== category) return false;
      if (status === 'all') {
        if (p.status === 'Inactive') return false;
      } else if (p.status !== status) {
        return false;
      }
      if (
        q &&
        !`${p.name} ${p.locationLabel} ${p.ownerName} ${p.category} ${p.tier}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [places, search, category, status, tierFilter]);

  const selectedPlace = useMemo(
    () =>
      filteredPlaces.find((p) => p.id === selectedId) ?? filteredPlaces[0] ?? null,
    [filteredPlaces, selectedId],
  );

  useEffect(() => {
    if (selectedPlace) {
      setDraftTier(selectedPlace.tier);
    }
  }, [selectedPlace?.id, selectedPlace?.tier]);

  const mapPins = useMemo(
    () =>
      filteredPlaces.map((p) => ({
        id: p.id,
        name: p.name,
        tier: p.tier,
        lat: p.lat,
        lng: p.lng,
        status: (p.status === 'Pending review' ? 'Pending review' : 'Published') as
          | 'Published'
          | 'Pending review',
        subtitle: p.locationLabel,
      })),
    [filteredPlaces],
  );

  return (
    <div>
      <PageHeader
        title="Places map"
        subtitle="Inspect ranked shops and pending locations around ABAC Suvarnabhumi."
        meta={`${filteredPlaces.length} of ${places.length} places shown`}
      />

      {/* Ranking tier quick-filter strip */}
      <div
        role="group"
        aria-label="Filter by ranking tier"
        className="flex flex-wrap items-center gap-2.5 mb-5"
      >
        <button
          type="button"
          onClick={() => setTierFilter('all')}
          className={cn(
            'inline-flex items-center gap-2 min-h-10 px-4 py-2 rounded-full text-small font-semibold transition-colors cursor-pointer border',
            tierFilter === 'all'
              ? 'bg-primary text-surface border-primary'
              : 'bg-surface text-text border-border hover:bg-surface-subtle',
          )}
        >
          <span>All tiers</span>
          <span className="tabular-nums opacity-80">{places.length}</span>
        </button>

        {RANK_TIER_ORDER.map((tier) => {
          const isActive = tierFilter === tier;
          return (
            <button
              key={tier}
              type="button"
              onClick={() => setTierFilter(isActive ? 'all' : tier)}
              className={cn(
                'inline-flex items-center gap-2 min-h-10 px-3 py-1.5 rounded-full text-small font-semibold transition-colors cursor-pointer border',
                isActive
                  ? 'bg-primary-soft border-primary text-primary ring-2 ring-primary/20'
                  : 'bg-surface border-border text-text hover:bg-surface-subtle',
              )}
            >
              <TierBadge tier={tier} size="sm" />
              <span className="tabular-nums text-secondary pr-1">{tierCounts[tier]}</span>
            </button>
          );
        })}
      </div>

      <FilterBar>
        <TextInput
          label="Search places"
          placeholder="Search shop, owner, or soi..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <SelectInput
          label="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          options={categoryOptions}
        />
        <SelectInput
          label="Listing status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          options={STATUS_OPTIONS}
        />
      </FilterBar>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-6 items-start">
        {/* Left: MapLibre vector map + legend */}
        <div className="space-y-4">
          <PlacesMap
            pins={mapPins}
            selectedId={selectedPlace?.id ?? null}
            onSelectPin={setSelectedId}
            heightClassName="h-[540px]"
          />

          <Card padding="sm">
            <div className="flex flex-wrap items-center justify-between gap-3 text-small">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-semibold text-text">Map legend:</span>
                {RANK_TIER_ORDER.map((tier) => (
                  <TierBadge key={tier} tier={tier} size="sm" />
                ))}
              </div>
              <div className="inline-flex items-center gap-2 text-secondary">
                <span
                  aria-hidden="true"
                  className="inline-block w-2.5 h-2.5 rounded-full bg-accent"
                />
                <span>Pending shop review</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right: Selected place inspector + tier manager */}
        <div className="space-y-5">
          {selectedPlace ? (
            <Card padding="none" className="overflow-hidden">
              <img
                src={selectedPlace.coverUrl}
                alt={selectedPlace.name}
                className="w-full h-[168px] object-cover block"
              />
              <div className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <TierBadge tier={selectedPlace.tier} />
                  <Badge
                    tone={
                      selectedPlace.status === 'Active'
                        ? 'positive'
                        : selectedPlace.status === 'Inactive'
                          ? 'neutral'
                          : 'warning'
                    }
                  >
                    {selectedPlace.status}
                  </Badge>
                </div>

                <h2 className="text-[1.25rem] font-bold text-text mt-3">
                  {selectedPlace.name}
                </h2>
                <p className="text-small text-secondary mt-1">
                  {selectedPlace.category} · Owner: {selectedPlace.ownerName}
                </p>

                <div className="flex items-center gap-1.5 text-small text-secondary mt-3">
                  <Star size={14} className="fill-secondary text-secondary" aria-hidden="true" />
                  <span>
                    {selectedPlace.rating.toFixed(1)} ({selectedPlace.reviewsCount}) ·{' '}
                    {selectedPlace.distanceLabel} · {selectedPlace.priceRange}
                  </span>
                </div>

                <div className="flex items-start gap-2 text-small text-secondary mt-2">
                  <MapPin size={15} className="shrink-0 mt-0.5 text-primary" aria-hidden="true" />
                  <div>
                    <div>{selectedPlace.locationLabel}</div>
                    <div className="text-xs opacity-80 tabular-nums mt-0.5">
                      {selectedPlace.lat.toFixed(4)}, {selectedPlace.lng.toFixed(4)}
                    </div>
                  </div>
                </div>

                {/* Tier assignment controls */}
                <div className="mt-5 pt-5 border-t border-border-subtle space-y-3">
                  <SelectInput
                    label="Ranking tier"
                    value={draftTier}
                    onChange={(e) => setDraftTier(e.target.value as RankTier)}
                    options={TIER_SELECT_OPTIONS}
                  />
                  <p className="text-xs text-secondary leading-relaxed">
                    {RANK_TIER_CONFIG[draftTier].description}
                  </p>
                  <Button
                    variant="primary"
                    size="md"
                    fullWidth
                    disabled={draftTier === selectedPlace.tier}
                    onClick={() => updatePlaceTier(selectedPlace.id, draftTier)}
                  >
                    Save ranking tier
                  </Button>

                  {selectedPlace.applicationId ? (
                    <Button
                      to={`/shop-approvals/${selectedPlace.applicationId}`}
                      variant="secondary"
                      size="md"
                      fullWidth
                      rightIcon={<ArrowRight size={15} aria-hidden="true" />}
                    >
                      Review shop application
                    </Button>
                  ) : (
                    <Button
                      to={`/shops/${selectedPlace.id}/edit`}
                      variant="secondary"
                      size="md"
                      fullWidth
                      rightIcon={<ArrowRight size={15} aria-hidden="true" />}
                    >
                      Edit shop details
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ) : (
            <StateCard
              eyebrow="Search · No results"
              title="No matching places."
              description="Try a different keyword or clear the current map filters."
              actionLabel="Clear filters"
              onAction={() => {
                setSearch('');
                setCategory('all');
                setStatus('all');
                setTierFilter('all');
              }}
            />
          )}

          {/* Visible places list */}
          {filteredPlaces.length > 0 && (
            <Card padding="sm">
              <h3 className="text-small font-semibold text-secondary px-2 mb-2">
                Visible places ({filteredPlaces.length})
              </h3>
              <ul className="divide-y divide-border-subtle max-h-[240px] overflow-y-auto">
                {filteredPlaces.map((place) => {
                  const isSelected = place.id === selectedPlace?.id;
                  return (
                    <li key={place.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(place.id)}
                        className={cn(
                          'w-full text-left px-2.5 py-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors cursor-pointer',
                          isSelected
                            ? 'bg-primary-soft/80'
                            : 'hover:bg-surface-subtle',
                        )}
                      >
                        <div className="min-w-0">
                          <div className="text-small font-semibold text-text truncate">
                            {place.name}
                          </div>
                          <div className="text-xs text-secondary truncate">
                            {place.category} · {place.locationLabel}
                          </div>
                        </div>
                        <TierBadge tier={place.tier} size="sm" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
