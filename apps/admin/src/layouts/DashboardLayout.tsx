import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar from './components/Sidebar';

export default function DashboardLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-canvas text-text">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile top bar */}
        <div className="lg:hidden sticky top-0 z-30 flex items-center justify-between bg-primary text-surface px-4 py-3 shadow-sm">
          <div>
            <span className="font-bold text-body tracking-tight">U-ABAC</span>
            <span className="text-small text-surface/75 ml-2">Community operations</span>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex items-center justify-center min-h-11 min-w-11 rounded-xl hover:bg-surface/10 cursor-pointer"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
        </div>

        <main className="flex-1 w-full max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-10 py-8 lg:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
