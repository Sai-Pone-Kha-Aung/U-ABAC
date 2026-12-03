import { Award, Crown, Medal, Shield } from 'lucide-react';
import type { RankTier } from '../data/mockAdminData';
import { cn } from './tokens';

export interface TierStyleConfig {
  label: RankTier;
  /** Pin fill background */
  pinBg: string;
  /** Pin text & icon color */
  pinText: string;
  /** Pin border/ring color */
  pinBorder: string;
  /** Soft badge classes */
  badgeClass: string;
  /** Priority for stacking pins on the map */
  zIndex: number;
  /** Short tier criteria hint */
  description: string;
}

export const RANK_TIER_CONFIG: Record<RankTier, TierStyleConfig> = {
  Platinum: {
    label: 'Platinum',
    pinBg: '#1E3A8A',
    pinText: '#FFFFFF',
    pinBorder: '#93C5FD',
    badgeClass: 'bg-primary text-surface',
    zIndex: 40,
    description: 'Top-rated campus landmark (4.8+ rating, high activity)',
  },
  Gold: {
    label: 'Gold',
    pinBg: '#FEF3C7',
    pinText: '#92400E',
    pinBorder: '#F59E0B',
    badgeClass: 'bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/40',
    zIndex: 30,
    description: 'Highly recommended local favorite (4.5+ rating)',
  },
  Silver: {
    label: 'Silver',
    pinBg: '#E2E8F0',
    pinText: '#334155',
    pinBorder: '#94A3B8',
    badgeClass: 'bg-[#E2E8F0] text-[#334155] border border-[#94A3B8]/50',
    zIndex: 20,
    description: 'Established neighborhood place with steady reviews',
  },
  Bronze: {
    label: 'Bronze',
    pinBg: '#FFEDD5',
    pinText: '#9A3412',
    pinBorder: '#EA580C',
    badgeClass: 'bg-[#FFEDD5] text-[#9A3412] border border-[#EA580C]/35',
    zIndex: 10,
    description: 'Verified entry-tier or newly onboarded shop',
  },
};

export const RANK_TIER_ORDER: RankTier[] = ['Platinum', 'Gold', 'Silver', 'Bronze'];

export interface TierBadgeProps {
  tier: RankTier;
  size?: 'sm' | 'md';
  className?: string;
}

export function TierBadge({ tier, size = 'md', className }: TierBadgeProps) {
  const cfg = RANK_TIER_CONFIG[tier];
  const Icon =
    tier === 'Platinum'
      ? Crown
      : tier === 'Gold'
        ? Award
        : tier === 'Silver'
          ? Medal
          : Shield;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-semibold leading-none whitespace-nowrap',
        size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-small',
        cfg.badgeClass,
        className,
      )}
    >
      <Icon size={size === 'sm' ? 12 : 14} aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  );
}
