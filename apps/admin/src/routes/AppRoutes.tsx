import { Navigate, Route, Routes } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import DashboardPage from '../pages/dashboard/DashboardPage';
import ModerationQueuePage from '../pages/moderation/ModerationQueuePage';
import PostReviewPage from '../pages/moderation/PostReviewPage';
import ShopApprovalsPage from '../pages/shops/ShopApprovalsPage';
import ShopApplicationPage from '../pages/shops/ShopApplicationPage';
import ShopsManagementPage from '../pages/shops/ShopsManagementPage';
import ShopFormPage from '../pages/shops/ShopFormPage';
import ScrapedShopsQueuePage from '../pages/scraped/ScrapedShopsQueuePage';
import ScrapedShopReviewPage from '../pages/scraped/ScrapedShopReviewPage';
import PlacesMapPage from '../pages/map/PlacesMapPage';
import UsersListPage from '../pages/users/UsersListPage';
import UserDetailPage from '../pages/users/UserDetailPage';
import SettingsPage from '../pages/settings/SettingsPage';
import ActivityLogPage from '../pages/activity/ActivityLogPage';
import AdminStatesPage from '../pages/states/AdminStatesPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<DashboardLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="moderation" element={<ModerationQueuePage />} />
        <Route path="moderation/:reportId" element={<PostReviewPage />} />
        <Route path="shops" element={<ShopsManagementPage />} />
        <Route path="shops/new" element={<ShopFormPage />} />
        <Route path="shops/:shopId/edit" element={<ShopFormPage />} />
        <Route path="shop-approvals" element={<ShopApprovalsPage />} />
        <Route path="shop-approvals/:shopId" element={<ShopApplicationPage />} />
        <Route path="scraped-shops" element={<ScrapedShopsQueuePage />} />
        <Route path="scraped-shops/:scrapedId" element={<ScrapedShopReviewPage />} />
        <Route path="places-map" element={<PlacesMapPage />} />
        <Route path="shop" element={<Navigate to="/shops" replace />} />
        <Route path="users" element={<UsersListPage />} />
        <Route path="users/:userId" element={<UserDetailPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="activity-log" element={<ActivityLogPage />} />
        <Route path="states" element={<AdminStatesPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
