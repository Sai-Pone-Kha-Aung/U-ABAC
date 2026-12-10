import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import {
  INITIAL_ACTIVITY_LOG,
  INITIAL_CATEGORIES,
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
  type ShopCategory,
  type ShopCategoryItem,
  type UserRole,
  type WorkspaceSettings,
} from '../data/mockAdminData';
import { Toast } from '../design-system';

export interface CreateShopInput {
  name: string;
  category: ShopCategory;
  tier: RankTier;
  ownerName: string;
  priceRange: string;
  distanceLabel: string;
  locationLabel: string;
  lat: number;
  lng: number;
  hours: string;
  phone: string;
  description: string;
  amenities: string[];
  coverUrl: string;
}

export type UpdateShopInput = Partial<CreateShopInput>;

interface AdminContextValue {
  reports: ReportedPost[];
  shops: ShopApplication[];
  managedShops: AdminPlace[];
  places: AdminPlace[];
  categories: ShopCategoryItem[];
  users: AdminUser[];
  settings: WorkspaceSettings;
  activityLog: ActivityLogEntry[];
  pendingReportsCount: number;
  pendingShopsCount: number;
  activeUsersCount: number;
  removeReport: (reportId: string, reason: string) => void;
  keepReport: (reportId: string, note: string) => void;
  escalateReport: (reportId: string, note: string) => void;
  approveShop: (shopId: string, note: string) => void;
  requestShopChanges: (shopId: string, note: string) => void;
  rejectShop: (shopId: string, note: string) => void;
  createShop: (input: CreateShopInput) => AdminPlace;
  updateShop: (shopId: string, patch: UpdateShopInput) => void;
  deactivateShop: (shopId: string, reason: string) => void;
  reactivateShop: (shopId: string) => void;
  categorizeShop: (shopId: string, category: ShopCategory) => void;
  addCategory: (name: string, description: string) => boolean;
  updatePlaceTier: (placeId: string, tier: RankTier) => void;
  restrictUser: (userId: string, reason: string) => void;
  suspendUser: (userId: string, reason: string, duration: string) => void;
  reactivateUser: (userId: string) => void;
  restoreUser: (userId: string) => void;
  changeUserRole: (userId: string, nextRole: UserRole, reason: string) => void;
  saveSettings: (nextSettings: WorkspaceSettings) => void;
  showToast: (message: string) => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

function formatBangkokTimestamp(): string {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const mins = String(now.getMinutes()).padStart(2, '0');
  return `10 Dec · ${hours}:${mins}`;
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const [reports, setReports] = useState<ReportedPost[]>(INITIAL_REPORTS);
  const [shops, setShops] = useState<ShopApplication[]>(INITIAL_SHOPS);
  const [managedShops, setManagedShops] = useState<AdminPlace[]>(INITIAL_PLACES);
  const [categories, setCategories] = useState<ShopCategoryItem[]>(INITIAL_CATEGORIES);
  const [users, setUsers] = useState<AdminUser[]>(INITIAL_USERS);
  const [settings, setSettings] = useState<WorkspaceSettings>(INITIAL_SETTINGS);
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>(INITIAL_ACTIVITY_LOG);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const appendLog = (title: string, subtitle: string, type: ActivityType) => {
    const entry: ActivityLogEntry = {
      id: `ACT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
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
    const item = reports.find((r) => r.id === reportId);
    const kind = item?.contentType ?? 'post';
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status: 'Removed' } : r)),
    );
    appendLog(`Removed a reported ${kind}`, `${reason} · ${reportId}`, 'moderation');
    setToastMessage(`Reported ${kind} (${reportId}) removed and logged.`);
  };

  const keepReport = (reportId: string, note: string) => {
    const item = reports.find((r) => r.id === reportId);
    const kind = item?.contentType ?? 'post';
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status: 'Kept' } : r)),
    );
    appendLog(
      `Kept a reported ${kind}`,
      `${note || 'No violation found'} · ${reportId}`,
      'moderation',
    );
    setToastMessage(`Reported ${kind} (${reportId}) kept and marked as reviewed.`);
  };

  const escalateReport = (reportId: string, note: string) => {
    const item = reports.find((r) => r.id === reportId);
    const kind = item?.contentType ?? 'post';
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status: 'Escalated' } : r)),
    );
    appendLog(
      `Escalated a reported ${kind}`,
      `${note || 'Needs senior admin review'} · ${reportId}`,
      'moderation',
    );
    setToastMessage(`Report ${reportId} escalated for senior review.`);
  };

  const approveShop = (shopId: string, note: string) => {
    const shop = shops.find((s) => s.id === shopId);
    setShops((prev) =>
      prev.map((s) => (s.id === shopId ? { ...s, status: 'Approved' } : s)),
    );
    if (shop) {
      setManagedShops((prev) => {
        if (prev.some((p) => p.applicationId === shop.id || p.id === shop.id)) {
          return prev.map((p) =>
            p.applicationId === shop.id ? { ...p, status: 'Active' } : p,
          );
        }
        const promoted: AdminPlace = {
          id: `PL-${1000 + prev.length + 1}`,
          name: shop.name,
          category: shop.category,
          tier: shop.tier,
          status: 'Active',
          rating: 4.8,
          reviewsCount: 1,
          distanceLabel: shop.category === 'Apartment' ? '600 m' : '500 m',
          priceRange: shop.category === 'Apartment' ? '฿7,000–10,000/mo' : '฿70–160',
          locationLabel: shop.locationLine1,
          lat: shop.lat,
          lng: shop.lng,
          ownerName: shop.ownerName,
          hours: shop.hours,
          phone: shop.phone,
          description: shop.description,
          amenities: shop.amenities,
          coverUrl: shop.coverUrl,
          applicationId: shop.id,
        };
        return [promoted, ...prev];
      });
    }
    appendLog(
      'Approved a shop page',
      `${shop?.name ?? shopId} · ${shopId}${note ? ` · ${note}` : ''}`,
      'shop',
    );
    setToastMessage(`${shop?.name ?? 'Shop'} approved and added to active shops.`);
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

  const createShop = (input: CreateShopInput): AdminPlace => {
    const nextId = `PL-${1001 + managedShops.length}`;
    const created: AdminPlace = {
      id: nextId,
      name: input.name.trim(),
      category: input.category,
      tier: input.tier,
      status: 'Active',
      rating: 5.0,
      reviewsCount: 0,
      distanceLabel: input.distanceLabel.trim() || '500 m',
      priceRange: input.priceRange.trim() || '฿80–160',
      locationLabel: input.locationLabel.trim(),
      lat: input.lat,
      lng: input.lng,
      ownerName: input.ownerName.trim(),
      hours: input.hours.trim() || 'Daily · 09:00–20:00',
      phone: input.phone.trim() || '02 000 0000',
      description: input.description.trim(),
      amenities: input.amenities,
      coverUrl: input.coverUrl,
    };
    setManagedShops((prev) => [created, ...prev]);
    appendLog(
      'Created a new shop',
      `${created.name} · ${created.category} · ${created.id}`,
      'shop',
    );
    setToastMessage(`${created.name} created and published.`);
    return created;
  };

  const updateShop = (shopId: string, patch: UpdateShopInput) => {
    const existing = managedShops.find((s) => s.id === shopId);
    if (!existing) return;
    setManagedShops((prev) =>
      prev.map((s) => (s.id === shopId ? { ...s, ...patch } : s)),
    );
    appendLog(
      'Updated shop details',
      `${patch.name ?? existing.name} · ${shopId}`,
      'shop',
    );
    setToastMessage(`${patch.name ?? existing.name} changes saved.`);
  };

  const deactivateShop = (shopId: string, reason: string) => {
    const existing = managedShops.find((s) => s.id === shopId);
    if (!existing) return;
    setManagedShops((prev) =>
      prev.map((s) =>
        s.id === shopId
          ? { ...s, status: 'Inactive', deactivationReason: reason }
          : s,
      ),
    );
    appendLog(
      'Deactivated a shop',
      `${existing.name} · ${shopId} · ${reason}`,
      'shop',
    );
    setToastMessage(`${existing.name} has been deactivated.`);
  };

  const reactivateShop = (shopId: string) => {
    const existing = managedShops.find((s) => s.id === shopId);
    if (!existing) return;
    setManagedShops((prev) =>
      prev.map((s) =>
        s.id === shopId
          ? { ...s, status: 'Active', deactivationReason: undefined }
          : s,
      ),
    );
    appendLog('Reactivated a shop', `${existing.name} · ${shopId}`, 'shop');
    setToastMessage(`${existing.name} is now active again.`);
  };

  const categorizeShop = (shopId: string, category: ShopCategory) => {
    const existing = managedShops.find((s) => s.id === shopId);
    if (!existing || existing.category === category) return;
    setManagedShops((prev) =>
      prev.map((s) => (s.id === shopId ? { ...s, category } : s)),
    );
    appendLog(
      'Recategorized a shop',
      `${existing.name} · ${existing.category} → ${category}`,
      'shop',
    );
    setToastMessage(`${existing.name} moved to ${category}.`);
  };

  const addCategory = (name: string, description: string): boolean => {
    const trimmed = name.trim();
    if (!trimmed) return false;
    const exists = categories.some(
      (c) => c.name.toLowerCase() === trimmed.toLowerCase(),
    );
    if (exists) return false;

    const newCat: ShopCategoryItem = {
      id: `cat-${Date.now()}`,
      name: trimmed,
      description: description.trim() || 'Campus local businesses and services',
    };
    setCategories((prev) => [...prev, newCat]);
    appendLog('Created shop category', trimmed, 'shop');
    setToastMessage(`Category “${trimmed}” added.`);
    return true;
  };

  const updatePlaceTier = (placeId: string, tier: RankTier) => {
    const publishedMatch = managedShops.find((p) => p.id === placeId);
    if (publishedMatch) {
      setManagedShops((prev) =>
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
              recentActivity: [
                { title: 'Account restricted', subtitle: `${reason} · Today` },
                ...u.recentActivity,
              ],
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

  const suspendUser = (userId: string, reason: string, duration: string) => {
    const user = users.find((u) => u.id === userId);
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,
              status: 'Suspended',
              suspensionReason: reason,
              suspensionDuration: duration,
              previousViolations: u.previousViolations + 1,
              recentActivity: [
                {
                  title: 'Account suspended',
                  subtitle: `${duration} · ${reason} · Today`,
                },
                ...u.recentActivity,
              ],
            }
          : u,
      ),
    );
    appendLog(
      'Suspended a user account',
      `${user?.name ?? userId} · ${userId} · ${duration} · ${reason}`,
      'user',
    );
    setToastMessage(`${user?.name ?? 'Account'} suspended (${duration}).`);
  };

  const reactivateUser = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,
              status: 'Active',
              suspensionReason: undefined,
              suspensionDuration: undefined,
              recentActivity: [
                { title: 'Account reactivated', subtitle: 'Access restored · Today' },
                ...u.recentActivity,
              ],
            }
          : u,
      ),
    );
    appendLog(
      'Reactivated user account',
      `${user?.name ?? userId} · ${userId}`,
      'user',
    );
    setToastMessage(`${user?.name ?? 'Account'} reactivated to Active.`);
  };

  const changeUserRole = (userId: string, nextRole: UserRole, reason: string) => {
    const user = users.find((u) => u.id === userId);
    if (!user || user.role === nextRole) return;
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,
              role: nextRole,
              recentActivity: [
                {
                  title: 'Role updated',
                  subtitle: `${u.role} → ${nextRole} · Today`,
                },
                ...u.recentActivity,
              ],
            }
          : u,
      ),
    );
    appendLog(
      'Changed user role',
      `${user.name} · ${user.role} → ${nextRole} · ${reason}`,
      'user',
    );
    setToastMessage(`${user.name} is now assigned the ${nextRole} role.`);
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
    const pendingReportsCount = reports.filter(
      (r) => r.status === 'Needs review' || r.status === 'Escalated',
    ).length;
    const pendingShopsCount = shops.filter((s) => s.status === 'Pending review').length;
    const inactiveDelta =
      users.filter((u) => u.status !== 'Active').length -
      INITIAL_USERS.filter((u) => u.status !== 'Active').length;

    const pendingApplicationPlaces: AdminPlace[] = shops
      .filter((s) => s.status === 'Pending review' || s.status === 'Changes requested')
      .map((s) => ({
        id: s.id,
        name: s.name,
        category: s.category,
        tier: s.tier,
        status: 'Pending review',
        rating: s.tier === 'Platinum' ? 4.9 : s.tier === 'Gold' ? 4.7 : s.tier === 'Silver' ? 4.4 : 4.1,
        reviewsCount: 0,
        distanceLabel: s.category === 'Apartment' ? '600 m' : '500 m',
        priceRange: s.category === 'Apartment' ? '฿7,000–10,000/mo' : '฿70–160',
        locationLabel: s.locationLine1,
        lat: s.lat,
        lng: s.lng,
        ownerName: s.ownerName,
        hours: s.hours,
        phone: s.phone,
        description: s.description,
        amenities: s.amenities,
        coverUrl: s.coverUrl,
        applicationId: s.id,
      }));

    return {
      reports,
      shops,
      managedShops,
      places: [...managedShops, ...pendingApplicationPlaces],
      categories,
      users,
      settings,
      activityLog,
      pendingReportsCount,
      pendingShopsCount,
      activeUsersCount: 2418 - inactiveDelta,
      removeReport,
      keepReport,
      escalateReport,
      approveShop,
      requestShopChanges,
      rejectShop,
      createShop,
      updateShop,
      deactivateShop,
      reactivateShop,
      categorizeShop,
      addCategory,
      updatePlaceTier,
      restrictUser,
      suspendUser,
      reactivateUser,
      restoreUser: reactivateUser,
      changeUserRole,
      saveSettings,
      showToast: setToastMessage,
    };
  }, [reports, shops, managedShops, categories, users, settings, activityLog]);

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
