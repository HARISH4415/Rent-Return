import { Toaster } from 'react-hot-toast';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import AdminLayout from './layouts/AdminLayout';
import DashboardLayout from './layouts/DashboardLayout';
import MainLayout from './layouts/MainLayout';
import AdminDashboard from './pages/AdminDashboard';
import Booking from './pages/Booking';
import Explore from './pages/Explore';
import Home from './pages/Home';
import ListItem from './pages/ListItem';
import MyListings from './pages/MyListings';
import MyRentals from './pages/MyRentals';
import ProductDetails from './pages/ProductDetails';
import Profile from './pages/Profile';
import Returns from './pages/Returns';
import Wallet from './pages/Wallet';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: '12px',
              background: '#1C1917',
              color: '#FEFCE8',
              fontSize: '13px',
              fontWeight: 600,
            },
          }}
        />

        <Routes>
          {/* Public & Marketplace Pages */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/products/:id" element={<ProductDetails />} />
            <Route
              path="/list-item"
              element={
                <ProtectedRoute>
                  <ListItem />
                </ProtectedRoute>
              }
            />
            <Route
              path="/booking/:productId"
              element={
                <ProtectedRoute>
                  <Booking />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* Borrower & Lender Dashboards */}
          <Route
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/my-rentals" element={<MyRentals />} />
            <Route path="/my-listings" element={<MyListings />} />
            <Route path="/returns" element={<Returns />} />
            <Route path="/wallet" element={<Wallet />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* Dark-Themed Admin Dashboard */}
          <Route
            element={
              <ProtectedRoute requireAdmin>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
