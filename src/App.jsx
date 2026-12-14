import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import ToastContainer from './components/ToastContainer';
import ProtectedRoute from './components/ProtectedRoute';
import { SkeletonCard, SkeletonTable } from './components/Skeleton';

// Landing sahifalari
const LandingLayout = lazy(() => import('./pages/landing/LandingLayout'));
const HomePage = lazy(() => import('./pages/landing/HomePage'));
const AboutPage = lazy(() => import('./pages/landing/AboutPage'));
const ContactPage = lazy(() => import('./pages/landing/ContactPage'));
const GalleryPage = lazy(() => import('./pages/landing/GalleryPage'));
const StaffPage = lazy(() => import('./pages/landing/StaffPage'));

// Admin panel sahifalari
const LoginPage = lazy(() => import('./pages/admin/LoginPage'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const DashboardPage = lazy(() => import('./pages/admin/DashboardPage'));
const ChildrenPage = lazy(() => import('./pages/admin/ChildrenPage'));
const ChildDetailPage = lazy(() => import('./pages/admin/ChildDetailPage'));
const GroupsPage = lazy(() => import('./pages/admin/GroupsPage'));
const PaymentsPage = lazy(() => import('./pages/admin/PaymentsPage'));
const DebtorsPage = lazy(() => import('./pages/admin/DebtorsPage'));
const WarehousePage = lazy(() => import('./pages/admin/WarehousePage'));
const StatisticsPage = lazy(() => import('./pages/admin/StatisticsPage'));
const MenuPage = lazy(() => import('./pages/admin/MenuPage'));
const LessonsPage = lazy(() => import('./pages/admin/LessonsPage'));
const StaffAdminPage = lazy(() => import('./pages/admin/StaffAdminPage'));
const ExpensesPage = lazy(() => import('./pages/admin/ExpensesPage'));
const AttendancePage = lazy(() => import('./pages/admin/AttendancePage'));
const TelegramPage = lazy(() => import('./pages/admin/TelegramPage'));
const CashboxPage = lazy(() => import('./pages/admin/CashboxPage'));
const ApplicationsPage = lazy(() => import('./pages/admin/ApplicationsPage'));
const GalleryAdminPage = lazy(() => import('./pages/admin/GalleryAdminPage'));
const SettingsPage = lazy(() => import('./pages/admin/SettingsPage'));

// Sahifa o'tganda yuqoriga qaytaruvchi yordamchi
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

// Yuklanish paytida ko'rsatiladigan skeleton qobig'i
function PageLoadingFallback() {
  return (
    <div className="container" style={{ padding: '32px 20px', display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
      <div className="card">
        <SkeletonTable rows={5} />
      </div>
    </div>
  );
}

// Asosiy marshrutlar xaritasi
export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <ToastContainer />
      <Suspense fallback={<PageLoadingFallback />}>
        <Routes>
          {/* Ochiq Landing sahifalari */}
          <Route path="/" element={<LandingLayout />}>
            <Route index element={<HomePage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="gallery" element={<GalleryPage />} />
            <Route path="staff" element={<StaffPage />} />
          </Route>

          {/* Admin kirish sahifasi */}
          <Route path="/admin/login" element={<LoginPage />} />

          {/* Himoyalangan Admin panel marshrutlari */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="children" element={<ChildrenPage />} />
            <Route path="children/:id" element={<ChildDetailPage />} />
            <Route path="groups" element={<GroupsPage />} />
            <Route path="payments" element={<PaymentsPage />} />
            <Route path="debtors" element={<DebtorsPage />} />
            <Route path="warehouse" element={<WarehousePage />} />
            <Route path="statistics" element={<StatisticsPage />} />
            <Route path="menu" element={<MenuPage />} />
            <Route path="lessons" element={<LessonsPage />} />
            <Route path="staff" element={<StaffAdminPage />} />
            <Route path="expenses" element={<ExpensesPage />} />
            <Route path="attendance" element={<AttendancePage />} />
            <Route path="telegram" element={<TelegramPage />} />
            <Route path="cashbox" element={<CashboxPage />} />
            <Route path="applications" element={<ApplicationsPage />} />
            <Route path="gallery" element={<GalleryAdminPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          {/* Noma'lum yo'llarni bosh sahifaga yo'naltirish */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
