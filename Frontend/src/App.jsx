import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import LoadingSpinner from './components/common/LoadingSpinner';
import ApiTest from './components/common/ApiTest';
import Chatbot from './components/Chatbot';

// Pages
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import AdminRequestManagement from './pages/AdminRequestManagement';
import AdminUserManagement from './pages/AdminUserManagement';
import AdminSetup from './pages/AdminSetup';
import AdminPickupPersonManagement from './pages/AdminPickupPersonManagement';
import AdminReports from './pages/AdminReports';
import AdminRejectRequest from './pages/AdminRejectRequest';
import EWasteRequest from './pages/EWasteRequest';
import MyRequests from './pages/MyRequests';
import RequestDetails from './pages/RequestDetails';
import PickupPersonDashboard from './pages/PickupPersonDashboard';
import PickupPersonProfile from './pages/PickupPersonProfile';

// Protected Route Component
const ProtectedRoute = ({ children, adminOnly = false, pickupPersonOnly = false }) => {
  const { isAuthenticated, isAdmin, isPickupPerson, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  if (pickupPersonOnly && !isPickupPerson) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Public Route Component (redirect if already logged in)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, isPickupPerson, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (isAuthenticated) {
    if (isAdmin) {
      return <Navigate to="/admin" replace />;
    } else if (isPickupPerson) {
      return <Navigate to="/pickup-dashboard" replace />;
    } else {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
};

function AppContent() {
  const { loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route 
            path="/login" 
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } 
          />
          <Route 
            path="/register" 
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            } 
          />

          {/* Protected Routes */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/request-pickup" 
            element={
              <ProtectedRoute>
                <EWasteRequest />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/my-requests" 
            element={
              <ProtectedRoute>
                <MyRequests />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/request/:id" 
            element={
              <ProtectedRoute>
                <RequestDetails />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/api-test" 
            element={
              <ProtectedRoute>
                <ApiTest />
              </ProtectedRoute>
            } 
          />

          {/* Admin Routes */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute adminOnly>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/requests" 
            element={
              <ProtectedRoute adminOnly>
                <AdminRequestManagement />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/requests/:requestId/reject" 
            element={
              <ProtectedRoute adminOnly>
                <AdminRejectRequest />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/users" 
            element={
              <ProtectedRoute adminOnly>
                <AdminUserManagement />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/pickup-persons" 
            element={
              <ProtectedRoute adminOnly>
                <AdminPickupPersonManagement />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/reports" 
            element={
              <ProtectedRoute adminOnly>
                <AdminReports />
              </ProtectedRoute>
            } 
          />

          {/* Pickup Person Routes */}
          <Route 
            path="/pickup-dashboard" 
            element={
              <ProtectedRoute pickupPersonOnly>
                <PickupPersonDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/pickup-requests" 
            element={
              <ProtectedRoute pickupPersonOnly>
                <PickupPersonDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/pickup-profile" 
            element={
              <ProtectedRoute pickupPersonOnly>
                <PickupPersonProfile />
              </ProtectedRoute>
            } 
          />

          {/* Admin Setup Route */}
          <Route path="/admin-setup" element={<AdminSetup />} />

          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <Chatbot />
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            theme: {
              primary: '#22c55e',
              secondary: '#black',
            },
          },
        }}
      />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true
        }}
      >
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;