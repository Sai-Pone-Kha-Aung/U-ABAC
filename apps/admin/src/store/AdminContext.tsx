import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import {
  INITIAL_ACTIVITY_LOG,
  INITIAL_PLACES,
  INITIAL_REPORTS,
  INITIAL_SETTINGS,
  INITIAL_SHOPS,
  INITIAL_USERS,
  type ActivityLogEntry,
  type ActivityType,
  type AdminPlace,
  type AdminUser,
  type RankTier,
  type ReportedPost,
  type ShopApplication,
  type WorkspaceSettings,
} from '../data/mockAdminData';
import { Toast } from '../design-system';

interface AdminContextValue {
  reports: ReportedPost[];
  shops: ShopApplication[];
  places: AdminPlace[];
  users: AdminUser[];
  settings: WorkspaceSettings;
  activityLog: ActivityLogEntry[];
  pendingReportsCount: number;
  pendingShopsCount: number;
  activeUsersCount: number;
  removeReport: (reportId: string, reason: string) => void;
  keepReport: (reportId: string, note: string) => void;
  approveShop: (shopId: string, note: string) => void;
  requestShopChanges: (shopId: string, note: string) => void;
  rejectShop: (shopId: string, note: string) => void;
  updatePlaceTier: (placeId: string, tier: RankTier) => void;
  restrictUser: (userId: string, reason: string) => void;
  restoreUser: (userId: string) => void;
  saveSettings: (nextSettings: WorkspaceSettings) => void;
  showToast: (message: string) => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

function formatBangkokTimestamp(): string {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const mins = String(now.getMinutes()).padStart(2, '0');
  return `10 Nov · ${hours}:${mins}`;
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const [reports, setReports] = useState<ReportedPost[]>(INITIAL_REPORTS);
  const [shops, setShops] = useState<ShopApplication[]>(INITIAL_SHOPS);
  const [publishedPlaces, setPublishedPlaces] = useState<AdminPlace[]>(INITIAL_PLACES);
  const [users, setUsers] = useState<AdminUser[]>(INITIAL_USERS);
  const [settings, setSettings] = useState<WorkspaceSettings>(INITIAL_SETTINGS);
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>(INITIAL_ACTIVITY_LOG);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const appendLog = (title: string, subtitle: string, type: ActivityType) => {
    const entry: ActivityLogEntry = {
      id: `ACT-${Date.now()}`,
      title,
      subtitle,
      admin: 'Admin',
      timestampLabel: formatBangkokTimestamp(),
      timestamp: Date.now(),
      type,
    };
    setActivityLog((prev) => [entry, ...prev]);
  };

  const removeReport = (reportId: string, reason: string) => {
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status: 'Removed' } : r)),
    );
    appendLog('Removed a reported post', `${reason} · ${reportId}`, 'moderation');
    setToastMessage(`Post ${reportId} removed and recorded in activity log.`);
  };

  const keepReport = (reportId: string, note: string) => {
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status: 'Kept' } : r)),
    );
    appendLog(
      'Reviewed a reported post',
      `${note || 'No violation found'} · ${reportId}`,
      'moderation',
    );
    setToastMessage(`Post ${reportId} kept and marked as reviewed.`);
  };

  const approveShop = (shopId: string, note: string) => {
    const shop = shops.find((s) => s.id === shopId);
    setShops((prev) =>
      prev.map((s) => (s.id === shopId ? { ...s, status: 'Approved' } : s)),
    );
    appendLog(
      'Approved a shop page',
      `${shop?.name ?? shopId} · ${shopId}${note ? ` · ${note}` : ''}`,
      'shop',
    );
    setToastMessage(`${shop?.name ?? 'Shop'} approved and published.`);
  };

  const requestShopChanges = (shopId: string, note: string) => {
    const shop = shops.find((s) => s.id === shopId);
    setShops((prev) =>
      prev.map((s) => (s.id === shopId ? { ...s, status: 'Changes requested' } : s)),
    );
    appendLog(
      'Requested shop application changes',
      `${shop?.name ?? shopId} · ${shopId}${note ? ` · ${note}` : ''}`,
      'shop',
    );
    setToastMessage(`Change request sent to ${shop?.ownerName ?? 'shop owner'}.`);
  };

  const rejectShop = (shopId: string, note: string) => {
    const shop = shops.find((s) => s.id === shopId);
    setShops((prev) =>
      prev.map((s) => (s.id === shopId ? { ...s, status: 'Rejected' } : s)),
    );
    appendLog(
      'Rejected a shop application',
      `${shop?.name ?? shopId} · ${shopId}${note ? ` · ${note}` : ''}`,
      'shop',
    );
    setToastMessage(`Application ${shopId} rejected and logged.`);
  };

  const updatePlaceTier = (placeId: string, tier: RankTier) => {
    const publishedMatch = publishedPlaces.find((p) => p.id === placeId);
    if (publishedMatch) {
      setPublishedPlaces((prev) =>
        prev.map((p) => (p.id === placeId ? { ...p, tier } : p)),
      );
      appendLog(
        'Updated place ranking tier',
        `${publishedMatch.name} · ${publishedMatch.tier} → ${tier}`,
        'shop',
      );
      setToastMessage(`${publishedMatch.name} updated to ${tier} tier.`);
      return;
    }

    const shopMatch = shops.find((s) => s.id === placeId);
    if (shopMatch) {
      setShops((prev) =>
        prev.map((s) => (s.id === placeId ? { ...s, tier } : s)),
      );
      appendLog(
        'Updated shop application tier',
        `${shopMatch.name} · ${shopMatch.tier} → ${tier}`,
        'shop',
      );
      setToastMessage(`${shopMatch.name} updated to ${tier} tier.`);
    }
  };

  const restrictUser = (userId: string, reason: string) => {
    const user = users.find((u) => u.id === userId);
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,
              status: 'Restricted',
              previousViolations: u.previousViolations + 1,
            }
          : u,
      ),
    );
    appendLog(
      'Restricted an account',
      `${user?.name ?? userId} · ${userId} · ${reason}`,
      'user',
    );
    setToastMessage(`${user?.name ?? 'Account'} has been temporarily restricted.`);
  };

  const restoreUser = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status: 'Active' } : u)),
    );
    appendLog(
      'Restored account access',
      `${user?.name ?? userId} · ${userId}`,
      'user',
    );
    setToastMessage(`${user?.name ?? 'Account'} access restored to Active.`);
  };

  const saveSettings = (nextSettings: WorkspaceSettings) => {
    setSettings(nextSettings);
    appendLog(
      'Updated workspace settings',
      'Moderation, security, and notification preferences saved',
      'settings',
    );
    setToastMessage('Workspace settings saved.');
  };

  const value = useMemo<AdminContextValue>(() => {
    const pendingReportsCount = reports.filter((r) => r.status === 'Needs review').length;
    const pendingShopsCount = shops.filter((s) => s.status === 'Pending review').length;
    const restrictedDelta =
      users.filter((u) => u.status === 'Restricted').length -
      INITIAL_USERS.filter((u) => u.status === 'Restricted').length;

    const shopDerivedPlaces: AdminPlace[] = shops
      .filter((s) => s.status !== 'Rejected')
      .map((s) => ({
        id: s.id,
        name: s.name,
        category: s.category,
        tier: s.tier,
        status: s.status === 'Approved' ? 'Published' : 'Pending review',
        rating: s.tier === 'Platinum' ? 4.9 : s.tier === 'Gold' ? 4.7 : s.tier === 'Silver' ? 4.4 : 4.1,
        reviewsCount: s.status === 'Approved' ? 12 : 0,
        distanceLabel: s.category === 'Apartment' ? '600 m' : '500 m',
        priceRange: s.category === 'Apartment' ? '฿7,000–10,000/mo' : '฿70–160',
        locationLabel: s.locationLine1,
        lat: s.lat,
        lng: s.lng,
        ownerName: s.ownerName,
        coverUrl: s.coverUrl,
        applicationId: s.id,
      }));

    return {
      reports,
      shops,
      places: [...publishedPlaces, ...shopDerivedPlaces],
      users,
      settings,
      activityLog,
      pendingReportsCount,
      pendingShopsCount,
      activeUsersCount: 2418 - restrictedDelta,
      removeReport,
      keepReport,
      approveShop,
      requestShopChanges,
      rejectShop,
      updatePlaceTier,
      restrictUser,
      restoreUser,
      saveSettings,
      showToast: setToastMessage,
    };
  }, [reports, shops, publishedPlaces, users, settings, activityLog]);

  return (
    <AdminContext.Provider value={value}>
      {children}
      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return ctx;
}
