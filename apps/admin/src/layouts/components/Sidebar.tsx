import { NavLink } from 'react-router-dom';
import { X } from 'lucide-react';
import { useAdmin } from '../../store/AdminContext';
import { cn } from '../../design-system';

interface NavItem {
  label: string;
  path: string;
  count?: number;
  end?: boolean;
}

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const getNavLinkClassName = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center justify-between w-full min-h-11 px-4 py-2.5 rounded-xl text-small sm:text-[0.9375rem] transition-colors motion-reduce:transition-none',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface',
    isActive
      ? 'bg-surface/15 text-surface font-semibold'
      : 'text-surface/85 font-normal hover:bg-surface/10 hover:text-surface',
  );

export default function Sidebar({ mobileOpen = false, onCloseMobile }: SidebarProps) {
  const { pendingReportsCount, pendingShopsCount, pendingScrapedCount } = useAdmin();

  const primaryNavItems: NavItem[] = [
    { label: 'Overview', path: '/', end: true },
    { label: 'Moderation', path: '/moderation', count: pendingReportsCount },
    { label: 'Shops', path: '/shops' },
    { label: 'Shop approvals', path: '/shop-approvals', count: pendingShopsCount },
    { label: 'Scraped queue', path: '/scraped-shops', count: pendingScrapedCount },
    { label: 'Places map', path: '/places-map' },
    { label: 'Users', path: '/users' },
    { label: 'Settings', path: '/settings' },
  ];

  const secondaryNavItems: NavItem[] = [
    { label: 'Activity log', path: '/activity-log' },
  ];

  const navContent = (
    <aside
      aria-label="Admin workspace navigation"
      className="flex flex-col justify-between bg-primary w-[244px] h-dvh overflow-y-auto shrink-0 px-4 py-8 text-surface"
    >
      <div className="flex flex-col w-full">
        <div className="px-3 mb-10 flex items-start justify-between gap-2">
          <div>
            <div className="text-[1.5rem] leading-tight font-bold tracking-tight text-surface">
              U-ABAC
            </div>
            <p className="text-small text-surface/75 mt-1">Community operations</p>
          </div>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="lg:hidden p-2 rounded-lg text-surface/80 hover:text-surface hover:bg-surface/10 cursor-pointer"
            >
              <X size={18} aria-hidden="true" />
            </button>
          )}
        </div>

        <nav aria-label="Primary" className="w-full">
          <ul className="flex flex-col gap-1.5">
            {primaryNavItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end={item.end}
                  onClick={onCloseMobile}
                  className={getNavLinkClassName}
                >
                  <span>{item.label}</span>
                  {typeof item.count === 'number' && item.count > 0 && (
                    <span className="text-small font-semibold tabular-nums text-surface">
                      {item.count}
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>

          <ul className="flex flex-col gap-1.5 mt-7">
            {secondaryNavItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  onClick={onCloseMobile}
                  className={getNavLinkClassName}
                >
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="mt-auto pt-8 px-3 text-small text-surface/70 leading-relaxed">
        <div>Admin workspace</div>
        <div>Example data</div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <div className="hidden lg:block shrink-0 sticky top-0 h-dvh self-start">
        {navContent}
      </div>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-text/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 flex">{navContent}</div>
        </div>
      )}
    </>
  );
}
