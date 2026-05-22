import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { AppProvider, useApp } from './context/AppContext';
import { Toaster } from 'sonner';

import Header from './components/Header';
import HomePage from './pages/HomePage';
import RoomsPage from './pages/RoomsPage';
import RoomDetailPage from './pages/RoomDetailPage';
import LoginPage from './pages/LoginPage';
import ProfilePage from './pages/ProfilePage';
import PaymentPage from './pages/PaymentPage';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminRooms from './pages/admin/AdminRooms';
import AdminBookings from './pages/admin/AdminBookings';
import AdminLogs from './pages/admin/AdminLogs';
import AdminProxy from './pages/admin/AdminProxy';

function ProtectedRoute({ children, requireRole }: { children: React.ReactNode; requireRole?: 'user' | 'admin' }) {
  const { user } = useApp();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireRole && user.role !== requireRole) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#0d2236',
            color: '#E0E2CA',
            border: '1px solid rgba(166, 161, 94, 0.2)',
          },
        }}
      />
      <BrowserRouter>
        <div className="min-h-screen bg-background text-foreground">
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/payment" element={<PaymentPage />} />

            <Route path="/" element={<><Header /><HomePage /></>} />
            <Route path="/rooms" element={<><Header /><RoomsPage /></>} />
            <Route path="/rooms/:id" element={<><Header /><RoomDetailPage /></>} />

            <Route path="/profile" element={
              <ProtectedRoute requireRole="user">
                <Header />
                <ProfilePage />
              </ProtectedRoute>
            } />

            <Route path="/admin" element={
              <ProtectedRoute requireRole="admin">
                <AdminLayout />
              </ProtectedRoute>
            }>
              <Route index element={<AdminDashboard />} />
              <Route path="rooms" element={<AdminRooms />} />
              <Route path="bookings" element={<AdminBookings />} />
              <Route path="logs" element={<AdminLogs />} />
              <Route path="proxy" element={<AdminProxy />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  );
}