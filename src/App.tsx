import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterStorePage } from './pages/auth/RegisterStorePage';
import { LandingPage } from './pages/LandingPage';
import { StoreDashboardPage } from './pages/store-admin/StoreDashboardPage';
import { PrintQueuePage } from './pages/store-admin/PrintQueuePage';
import { AuditLogsPage } from './pages/store-admin/AuditLogsPage';
import { PrinterManagementPage } from './pages/store-admin/PrinterManagementPage';
import { PricingManagementPage } from './pages/store-admin/PricingManagementPage';
import { QrManagementPage } from './pages/store-admin/QrManagementPage';
import { StaffManagementPage } from './pages/store-admin/StaffManagementPage';
import { StoreSettingsPage } from './pages/store-admin/StoreSettingsPage';
import { CustomerStorePage } from './pages/customer/CustomerStorePage';
import { OrderTrackingPage } from './pages/customer/OrderTrackingPage';
import { SuperAdminDashboardPage } from './pages/super-admin/SuperAdminDashboardPage';

const queryClient = new QueryClient();

export function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/s/:storeSlug" element={<CustomerStorePage />} />
              <Route path="/s/:storeSlug/track/:orderNumber" element={<OrderTrackingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterStorePage />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['store_owner', 'store_manager', 'print_operator', 'cashier']}>
                    <StoreDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/queue"
                element={
                  <ProtectedRoute allowedRoles={['store_owner', 'store_manager', 'print_operator', 'cashier']}>
                    <PrintQueuePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/logs"
                element={
                  <ProtectedRoute allowedRoles={['store_owner', 'store_manager']}>
                    <AuditLogsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/printers"
                element={
                  <ProtectedRoute allowedRoles={['store_owner', 'store_manager', 'print_operator']}>
                    <PrinterManagementPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/pricing"
                element={
                  <ProtectedRoute allowedRoles={['store_owner', 'store_manager']}>
                    <PricingManagementPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/qr"
                element={
                  <ProtectedRoute allowedRoles={['store_owner', 'store_manager', 'print_operator', 'cashier']}>
                    <QrManagementPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/staff"
                element={
                  <ProtectedRoute allowedRoles={['store_owner', 'store_manager']}>
                    <StaffManagementPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/settings"
                element={
                  <ProtectedRoute allowedRoles={['store_owner', 'store_manager']}>
                    <StoreSettingsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/*"
                element={
                  <ProtectedRoute allowedRoles={['store_owner', 'store_manager', 'print_operator', 'cashier']}>
                    <StoreDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/super-admin/*"
                element={
                  <ProtectedRoute allowedRoles={['super_admin']}>
                    <SuperAdminDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
