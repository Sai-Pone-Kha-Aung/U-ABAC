import { Camera, Clapperboard, Globe, MapPin } from 'lucide-react';
import type { ScrapeSource } from '../../../data/mockAdminData';
import { cn } from '../../../design-system';

export interface SourcePlatformBadgeProps {
  source: ScrapeSource;
  size?: 'sm' | 'md';
  className?: string;
}

export const SOURCE_PLATFORM_META: Record<
  ScrapeSource,
  { label: string; badgeClass: string; Icon: typeof MapPin }
> = {
  google_maps: {
    label: 'Google Maps',
    badgeClass: 'bg-positive-soft text-positive',
    Icon: MapPin,
  },
  facebook: {
    label: 'Facebook',
    badgeClass: 'bg-primary-soft text-primary',
    Icon: Globe,
  },
  instagram: {
    label: 'Instagram',
    badgeClass: 'bg-[#FCE7F3] text-[#9D174D]',
    Icon: Camera,
  },
  tiktok: {
    label: 'TikTok',
    badgeClass: 'bg-surface-muted text-text',
    Icon: Clapperboard,
  },
};

export function SourcePlatformBadge({
  source,
  size = 'sm',
  className,
}: SourcePlatformBadgeProps) {
  const { label, badgeClass, Icon } = SOURCE_PLATFORM_META[source];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-semibold leading-none whitespace-nowrap',
        size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-small',
        badgeClass,
        className,
      )}
    >
      <Icon size={size === 'sm' ? 12 : 14} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
