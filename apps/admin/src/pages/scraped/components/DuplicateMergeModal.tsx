import { useEffect, useState } from 'react';
import { GitMerge } from 'lucide-react';
import type { AdminPlace, ScrapedShopCandidate } from '../../../data/mockAdminData';
import {
  Button,
  FormModal,
  SelectInput,
  TextArea,
  cn,
} from '../../../design-system';

export interface DuplicateMergeModalProps {
  open: boolean;
  scraped: ScrapedShopCandidate;
  managedShops: AdminPlace[];
  onClose: () => void;
  onConfirmMerge: (
    targetShopId: string,
    mergedFields: Partial<AdminPlace>,
    note: string,
  ) => void;
}

type MergeableFieldKey =
  | 'name'
  | 'category'
  | 'locationLabel'
  | 'hours'
  | 'phone'
  | 'priceRange'
  | 'description';

const MERGE_FIELDS: Array<{ key: MergeableFieldKey; label: string }> = [
  { key: 'name', label: 'Shop name' },
  { key: 'category', label: 'Category' },
  { key: 'locationLabel', label: 'Location' },
  { key: 'hours', label: 'Opening hours' },
  { key: 'phone', label: 'Phone' },
  { key: 'priceRange', label: 'Price range' },
  { key: 'description', label: 'Description' },
];

export function DuplicateMergeModal({
  open,
  scraped,
  managedShops,
  onClose,
  onConfirmMerge,
}: DuplicateMergeModalProps) {
  const defaultTargetId =
    scraped.duplicateMatch?.targetShopId ?? managedShops[0]?.id ?? '';

  const [targetShopId, setTargetShopId] = useState(defaultTargetId);
  const [choices, setChoices] = useState<Record<MergeableFieldKey, 'existing' | 'scraped'>>({
    name: 'existing',
    category: 'existing',
    locationLabel: 'existing',
    hours: 'scraped',
    phone: 'existing',
    priceRange: 'scraped',
    description: 'existing',
  });
  const [note, setNote] = useState(
    'Merged fresher hours and pricing from scraped listing while keeping verified shop identity.',
  );

  useEffect(() => {
    if (open) {
      setTargetShopId(
        scraped.duplicateMatch?.targetShopId ?? managedShops[0]?.id ?? '',
      );
      setChoices({
        name: 'existing',
        category: 'existing',
        locationLabel: 'existing',
        hours: 'scraped',
        phone: 'existing',
        priceRange: 'scraped',
        description: 'existing',
      });
    }
  }, [open, scraped.id, scraped.duplicateMatch?.targetShopId, managedShops]);

  const targetShop = managedShops.find((s) => s.id === targetShopId);

  const handleConfirm = () => {
    if (!targetShop) return;
    const mergedFields: Partial<AdminPlace> = {};
    for (const { key } of MERGE_FIELDS) {
      mergedFields[key] =
        choices[key] === 'scraped' ? scraped[key] : targetShop[key];
    }
    onConfirmMerge(targetShop.id, mergedFields, note.trim());
  };

  return (
    <FormModal
      open={open}
      title="Merge duplicate shop"
      description="Choose which values to keep for each field. The existing shop will be updated and this scraped record marked Merged."
      onClose={onClose}
    >
      <div className="space-y-5">
        <SelectInput
          label="Target existing shop"
          value={targetShopId}
          onChange={(e) => setTargetShopId(e.target.value)}
          options={managedShops.map((shop) => ({
            value: shop.id,
            label: `${shop.name} (${shop.id} · ${shop.category})`,
          }))}
        />

        {targetShop && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-semibold text-secondary px-1">
              <div>Existing: {targetShop.name}</div>
              <div>Scraped: {scraped.name}</div>
            </div>

            {MERGE_FIELDS.map(({ key, label }) => {
              const existingVal = targetShop[key];
              const scrapedVal = scraped[key];
              const selected = choices[key];

              return (
                <div
                  key={key}
                  className="rounded-xl border border-border-subtle bg-canvas/50 p-3 space-y-2"
                >
                  <div className="text-xs font-semibold text-text">{label}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setChoices((prev) => ({ ...prev, [key]: 'existing' }))
                      }
                      className={cn(
                        'text-left rounded-xl p-2.5 border text-xs transition-colors cursor-pointer',
                        selected === 'existing'
                          ? 'bg-primary-soft border-primary text-text ring-2 ring-primary/15'
                          : 'bg-surface border-border text-secondary hover:text-text',
                      )}
                    >
                      <div className="font-semibold text-[11px] text-primary mb-0.5">
                        Keep existing
                      </div>
                      <div className="line-clamp-2">{existingVal}</div>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setChoices((prev) => ({ ...prev, [key]: 'scraped' }))
                      }
                      className={cn(
                        'text-left rounded-xl p-2.5 border text-xs transition-colors cursor-pointer',
                        selected === 'scraped'
                          ? 'bg-primary-soft border-primary text-text ring-2 ring-primary/15'
                          : 'bg-surface border-border text-secondary hover:text-text',
                      )}
                    >
                      <div className="font-semibold text-[11px] text-primary mb-0.5">
                        Use scraped
                      </div>
                      <div className="line-clamp-2">{scrapedVal}</div>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <TextArea
          label="Merge note (recorded in activity log)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          surface="canvas"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <Button variant="secondary" size="lg" fullWidth onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="lg"
            fullWidth
            disabled={!targetShop}
            leftIcon={<GitMerge size={16} aria-hidden="true" />}
            onClick={handleConfirm}
          >
            Confirm merge
          </Button>
        </div>
      </div>
    </FormModal>
  );
}
