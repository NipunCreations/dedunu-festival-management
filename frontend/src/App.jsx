import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Layouts
import PublicLayout from './components/layouts/PublicLayout';
import AdminLayout from './components/layouts/AdminLayout';

// Public Pages
import HomePage from './pages/public/HomePage';
import ItemsPage from './pages/public/ItemsPage';
import EventsPage from './pages/public/EventsPage';
import AboutPage from './pages/public/AboutPage';
import ContactPage from './pages/public/ContactPage';
import QuotationPage from './pages/public/QuotationPage';

// Admin Pages
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminQuotations from './pages/admin/AdminQuotations';
import AdminInventory from './pages/admin/AdminInventory';
import AdminBookings from './pages/admin/AdminBookings';
import AdminInvoices from './pages/admin/AdminInvoices';
import AdminContentManagement from './pages/admin/AdminContentManagement';
import AdminFinance from './pages/admin/AdminFinance';
import AdminEmployees from './pages/admin/AdminEmployees';
import AdminSettings from './pages/admin/AdminSettings';

// Protected Route Component
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="items" element={<ItemsPage />} />
            <Route path="events" element={<EventsPage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="quotation" element={<QuotationPage />} />
          </Route>

          {/* Admin Login (No Layout) */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Protected Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="quotations" element={<AdminQuotations />} />
            <Route path="inventory" element={<AdminInventory />} />
            <Route path="bookings" element={<AdminBookings />} />
            <Route path="invoices" element={<AdminInvoices />} />
            <Route path="content" element={<AdminContentManagement />} />
            <Route path="finance" element={<AdminFinance />} />
            <Route path="employees" element={<AdminEmployees />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          {/* 404 Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
