// src/App.js
import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider, useAuth } from './context/AuthContext';

// ─── Lazy-loaded pages ──────────────────────────────────────────────────────
const LandingPage       = lazy(() => import('./components/Common/LandingPage'));
const LoginPage         = lazy(() => import('./components/Common/LoginPage'));
const RegisterPage      = lazy(() => import('./components/Common/RegisterPage'));
const ProviderRegister  = lazy(() => import('./components/Common/ProviderRegister'));

// User Dashboard
const UserLayout        = lazy(() => import('./components/User/UserLayout'));
const UserDashboard     = lazy(() => import('./components/User/UserDashboard'));
const BookAppointment   = lazy(() => import('./components/User/BookAppointment'));
const MyAppointments    = lazy(() => import('./components/User/MyAppointments'));
const AppointmentDetail = lazy(() => import('./components/User/AppointmentDetail'));
const UserProfile       = lazy(() => import('./components/User/UserProfile'));
const ProvidersSearch   = lazy(() => import('./components/User/ProvidersSearch'));

// Provider Dashboard
const ProviderLayout    = lazy(() => import('./components/Provider/ProviderLayout'));
const ProviderDashboard = lazy(() => import('./components/Provider/ProviderDashboard'));
const ProviderSchedule  = lazy(() => import('./components/Provider/ProviderSchedule'));
const ProviderAnalytics = lazy(() => import('./components/Provider/ProviderAnalytics'));
const ProviderSettings  = lazy(() => import('./components/Provider/ProviderSettings'));
const ManageLeave       = lazy(() => import('./components/Provider/ManageLeave'));

// Admin Dashboard
const AdminLayout       = lazy(() => import('./components/Admin/AdminLayout'));
const AdminDashboard    = lazy(() => import('./components/Admin/AdminDashboard'));
const ManageUsers       = lazy(() => import('./components/Admin/ManageUsers'));
const ManageProviders   = lazy(() => import('./components/Admin/ManageProviders'));
const ManageCategories  = lazy(() => import('./components/Admin/ManageCategories'));
const AdminAppointments = lazy(() => import('./components/Admin/AdminAppointments'));
const AISettings        = lazy(() => import('./components/Admin/AISettings'));
const SystemSettings    = lazy(() => import('./components/Admin/SystemSettings'));

// ─── Guards ─────────────────────────────────────────────────────────────────
const RequireAuth = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user)   return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

const PageLoader = () => (
  <div className="d-flex align-items-center justify-content-center" style={{ height: '100vh' }}>
    <div className="text-center">
      <div className="spinner-border text-primary mb-3" style={{ width: 40, height: 40 }} />
      <div className="text-muted small">Loading BookEase…</div>
    </div>
  </div>
);

const SuspenseWrap = ({ children }) => (
  <Suspense fallback={<PageLoader />}>{children}</Suspense>
);

// ─── App ─────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <AuthProvider>
      <Router>
        <SuspenseWrap>
          <Routes>
            {/* Public */}
            <Route path="/"                  element={<LandingPage />} />
            <Route path="/login"             element={<LoginPage />} />
            <Route path="/register"          element={<RegisterPage />} />
            <Route path="/register/provider" element={<ProviderRegister />} />

            {/* User Routes */}
            <Route path="/dashboard" element={
              <RequireAuth roles={['user']}>
                <UserLayout />
              </RequireAuth>
            }>
              <Route index                   element={<UserDashboard />} />
              <Route path="book"             element={<BookAppointment />} />
              <Route path="appointments"     element={<MyAppointments />} />
              <Route path="appointments/:id" element={<AppointmentDetail />} />
              <Route path="providers"        element={<ProvidersSearch />} />
              <Route path="profile"          element={<UserProfile />} />
            </Route>

            {/* Provider Routes */}
            <Route path="/provider" element={
              <RequireAuth roles={['provider']}>
                <ProviderLayout />
              </RequireAuth>
            }>
              <Route index                element={<ProviderDashboard />} />
              <Route path="schedule"      element={<ProviderSchedule />} />
              <Route path="analytics"     element={<ProviderAnalytics />} />
              <Route path="settings"      element={<ProviderSettings />} />
              <Route path="leave"         element={<ManageLeave />} />
            </Route>

            {/* Admin Routes */}
            <Route path="/admin" element={
              <RequireAuth roles={['admin']}>
                <AdminLayout />
              </RequireAuth>
            }>
              <Route index                  element={<AdminDashboard />} />
              <Route path="users"           element={<ManageUsers />} />
              <Route path="providers"       element={<ManageProviders />} />
              <Route path="categories"      element={<ManageCategories />} />
              <Route path="appointments"    element={<AdminAppointments />} />
              <Route path="ai-settings"     element={<AISettings />} />
              <Route path="settings"        element={<SystemSettings />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SuspenseWrap>
      </Router>

      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="light"
      />
    </AuthProvider>
  );
}
