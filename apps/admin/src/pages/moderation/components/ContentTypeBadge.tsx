import { FileText, Image as ImageIcon, Video } from 'lucide-react';
import type { ContentType } from '../../../data/mockAdminData';
import { cn } from '../../../design-system';

export interface ContentTypeBadgeProps {
  type: ContentType;
  size?: 'sm' | 'md';
  className?: string;
}

const config: Record<
  ContentType,
  { label: string; badgeClass: string; Icon: typeof FileText }
> = {
  post: {
    label: 'Post',
    badgeClass: 'bg-primary-soft text-primary',
    Icon: FileText,
  },
  photo: {
    label: 'Photo',
    badgeClass: 'bg-positive-soft text-positive',
    Icon: ImageIcon,
  },
  video: {
    label: 'Video',
    badgeClass: 'bg-accent-soft text-accent-text',
    Icon: Video,
  },
};

export function ContentTypeBadge({
  type,
  size = 'sm',
  className,
}: ContentTypeBadgeProps) {
  const { label, badgeClass, Icon } = config[type];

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
