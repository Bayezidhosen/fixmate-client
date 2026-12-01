import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from './components/ui/sonner.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { ProtectedRoute } from './components/ProtectedRoute.tsx';
import { ScrollToTop } from './components/ScrollToTop.tsx';

import { HomePage } from './pages/HomePage.tsx';
import { ServicesPage } from './pages/ServicesPage.tsx';

// Route-level code splitting keeps the initial payload lean: Zod/React Hook
// Form and the heavier page modules only load when a route is visited.
const ServiceDetailsPage = lazy(() =>
  import('./pages/ServiceDetailsPage.tsx').then((m) => ({ default: m.ServiceDetailsPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage.tsx').then((m) => ({ default: m.AboutPage }))
);
const SignUpPage = lazy(() =>
  import('./pages/SignUpPage.tsx').then((m) => ({ default: m.SignUpPage }))
);
const SignInPage = lazy(() =>
  import('./pages/SignInPage.tsx').then((m) => ({ default: m.SignInPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage.tsx').then((m) => ({ default: m.NotFoundPage }))
);

// Auth-gated routes are code-split so dashboard/payment bundles (Recharts,
// jsPDF, etc.) are only downloaded by the users who actually visit them.
const PaymentCheckoutPage = lazy(() =>
  import('./pages/PaymentCheckoutPage.tsx').then((m) => ({ default: m.PaymentCheckoutPage }))
);
const PaymentSuccessPage = lazy(() =>
  import('./pages/PaymentSuccessPage.tsx').then((m) => ({ default: m.PaymentSuccessPage }))
);
const PaymentCancelPage = lazy(() =>
  import('./pages/PaymentCancelPage.tsx').then((m) => ({ default: m.PaymentCancelPage }))
);

const CustomerOverviewPage = lazy(() =>
  import('./pages/dashboard/CustomerOverviewPage.tsx').then((m) => ({ default: m.CustomerOverviewPage }))
);
const CustomerBookingsPage = lazy(() =>
  import('./pages/dashboard/CustomerBookingsPage.tsx').then((m) => ({ default: m.CustomerBookingsPage }))
);
const CustomerPaymentsPage = lazy(() =>
  import('./pages/dashboard/CustomerPaymentsPage.tsx').then((m) => ({ default: m.CustomerPaymentsPage }))
);

const TechnicianOverviewPage = lazy(() =>
  import('./pages/dashboard/TechnicianOverviewPage.tsx').then((m) => ({ default: m.TechnicianOverviewPage }))
);
const TechnicianAddServicePage = lazy(() =>
  import('./pages/dashboard/TechnicianAddServicePage.tsx').then((m) => ({ default: m.TechnicianAddServicePage }))
);
const TechnicianMyServicesPage = lazy(() =>
  import('./pages/dashboard/TechnicianMyServicesPage.tsx').then((m) => ({ default: m.TechnicianMyServicesPage }))
);
const TechnicianRequestsPage = lazy(() =>
  import('./pages/dashboard/TechnicianRequestsPage.tsx').then((m) => ({ default: m.TechnicianRequestsPage }))
);

const AdminOverviewPage = lazy(() =>
  import('./pages/dashboard/AdminOverviewPage.tsx').then((m) => ({ default: m.AdminOverviewPage }))
);
const AdminUsersPage = lazy(() =>
  import('./pages/dashboard/AdminUsersPage.tsx').then((m) => ({ default: m.AdminUsersPage }))
);
const AdminServicesPage = lazy(() =>
  import('./pages/dashboard/AdminServicesPage.tsx').then((m) => ({ default: m.AdminServicesPage }))
);
const AdminBookingsPage = lazy(() =>
  import('./pages/dashboard/AdminBookingsPage.tsx').then((m) => ({ default: m.AdminBookingsPage }))
);
const AdminTransactionsPage = lazy(() =>
  import('./pages/dashboard/AdminTransactionsPage.tsx').then((m) => ({ default: m.AdminTransactionsPage }))
);

const ProfilePage = lazy(() =>
  import('./pages/dashboard/ProfilePage.tsx').then((m) => ({ default: m.ProfilePage }))
);

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <div
        role="status"
        aria-label="Loading"
        className="size-9 animate-spin rounded-full border-[3px] border-border border-t-primary motion-reduce:animate-none"
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Toaster position="top-right" richColors />
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/services/:id" element={<ServiceDetailsPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/sign-up" element={<SignUpPage />} />
                <Route path="/sign-in" element={<SignInPage />} />

                {/* Payment Routes */}
                <Route
                  path="/payment/checkout"
                  element={
                    <ProtectedRoute allowedRoles={['customer']}>
                      <PaymentCheckoutPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/payment/success"
                  element={
                    <ProtectedRoute allowedRoles={['customer']}>
                      <PaymentSuccessPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/payment/cancel"
                  element={
                    <ProtectedRoute allowedRoles={['customer']}>
                      <PaymentCancelPage />
                    </ProtectedRoute>
                  }
                />

                {/* Customer Dashboard */}
                <Route
                  path="/dashboard/customer"
                  element={
                    <ProtectedRoute allowedRoles={['customer']}>
                      <CustomerOverviewPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/customer/bookings"
                  element={
                    <ProtectedRoute allowedRoles={['customer']}>
                      <CustomerBookingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/customer/payments"
                  element={
                    <ProtectedRoute allowedRoles={['customer']}>
                      <CustomerPaymentsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Technician Dashboard */}
                <Route
                  path="/dashboard/technician"
                  element={
                    <ProtectedRoute allowedRoles={['technician']}>
                      <TechnicianOverviewPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/technician/add-service"
                  element={
                    <ProtectedRoute allowedRoles={['technician']}>
                      <TechnicianAddServicePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/technician/my-services"
                  element={
                    <ProtectedRoute allowedRoles={['technician']}>
                      <TechnicianMyServicesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/technician/requests"
                  element={
                    <ProtectedRoute allowedRoles={['technician']}>
                      <TechnicianRequestsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Dashboard */}
                <Route
                  path="/dashboard/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminOverviewPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/admin/users"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminUsersPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/admin/services"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminServicesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/admin/bookings"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminBookingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/admin/transactions"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminTransactionsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Shared Profile */}
                <Route
                  path="/dashboard/profile"
                  element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />

                {/* Custom 404 */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
