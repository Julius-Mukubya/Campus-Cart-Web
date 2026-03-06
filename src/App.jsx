import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth.jsx';
import { LoginPage } from './features/Auth';
import { Dashboard } from './features/Dashboard';
import { Profile } from './features/Profile';
import Users from './features/Users/Users';
import Sellers from './features/Sellers/Sellers';
import Orders from './features/Orders/Orders';
import Payments from './features/Payments/Payments';
import Analytics from './features/Analytics/Analytics';
import Settings from './features/Settings/Settings';
import Categories from './features/Categories/Categories';
import Products from './features/Products/Products';
import Tickets from './features/Tickets/Tickets';
import Delivery from './features/Delivery/Delivery';
import Locations from './features/Locations/Locations';
import Notifications from './features/Notifications/Notifications';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginPage />} />
          
          {/* Dashboard Routes - All roles use the same component */}
          <Route path="/superadmin/dashboard" element={<Dashboard />} />
          <Route path="/admin/dashboard" element={<Dashboard />} />
          <Route path="/coordinator/dashboard" element={<Dashboard />} />
          <Route path="/support/dashboard" element={<Dashboard />} />
          <Route path="/delivery/dashboard" element={<Dashboard />} />
          <Route path="/seller/dashboard" element={<Dashboard />} />
          <Route path="/customer/home" element={<Dashboard />} />
          <Route path="/dashboard" element={<Dashboard />} />
          
          {/* Profile Route */}
          <Route path="/profile" element={<Profile />} />
          
          {/* Shared Feature Routes - Accessible by all users */}
          <Route path="/superadmin/users" element={<Users />} />
          <Route path="/superadmin/users/admins" element={<Users />} />
          <Route path="/superadmin/users/staff" element={<Users />} />
          <Route path="/superadmin/users/sellers" element={<Users />} />
          <Route path="/superadmin/users/customers" element={<Users />} />
          <Route path="/superadmin/sellers" element={<Sellers />} />
          <Route path="/superadmin/orders" element={<Orders />} />
          <Route path="/superadmin/payments" element={<Payments />} />
          <Route path="/superadmin/analytics" element={<Analytics />} />
          <Route path="/superadmin/settings" element={<Settings />} />
          <Route path="/superadmin/categories" element={<Categories />} />
          <Route path="/superadmin/products" element={<Products />} />
          <Route path="/superadmin/tickets" element={<Tickets />} />
          <Route path="/superadmin/delivery" element={<Delivery />} />
          <Route path="/superadmin/locations" element={<Locations />} />
          <Route path="/superadmin/notifications" element={<Notifications />} />

          {/* Admin Routes */}
          <Route path="/admin/users" element={<Users />} />
          <Route path="/admin/sellers" element={<Sellers />} />
          <Route path="/admin/orders" element={<Orders />} />
          <Route path="/admin/payments" element={<Payments />} />
          <Route path="/admin/analytics" element={<Analytics />} />
          <Route path="/admin/settings" element={<Settings />} />
          <Route path="/admin/categories" element={<Categories />} />
          <Route path="/admin/products" element={<Products />} />
          <Route path="/admin/tickets" element={<Tickets />} />
          <Route path="/admin/notifications" element={<Notifications />} />

          {/* Coordinator Routes */}
          <Route path="/coordinator/orders" element={<Orders />} />
          <Route path="/coordinator/assign-delivery" element={<Delivery />} />
          <Route path="/coordinator/batches" element={<Orders />} />
          <Route path="/coordinator/locations" element={<Locations />} />
          <Route path="/coordinator/analytics" element={<Analytics />} />
          <Route path="/coordinator/notifications" element={<Notifications />} />

          {/* Support Routes */}
          <Route path="/support/tickets" element={<Tickets />} />
          <Route path="/support/chat" element={<Tickets />} />
          <Route path="/support/moderation" element={<Users />} />
          <Route path="/support/help-center" element={<Tickets />} />
          <Route path="/support/faq" element={<Tickets />} />
          <Route path="/support/notifications" element={<Notifications />} />

          {/* Delivery Routes */}
          <Route path="/delivery/route-planner" element={<Delivery />} />
          <Route path="/delivery/orders" element={<Orders />} />
          <Route path="/delivery/active" element={<Delivery />} />
          <Route path="/delivery/history" element={<Orders />} />
          <Route path="/delivery/statistics" element={<Analytics />} />
          <Route path="/delivery/notifications" element={<Notifications />} />

          {/* Seller Routes */}
          <Route path="/seller/orders" element={<Orders />} />
          <Route path="/seller/products" element={<Products />} />
          <Route path="/seller/add-product" element={<Products />} />
          <Route path="/seller/earnings" element={<Payments />} />
          <Route path="/seller/analytics" element={<Analytics />} />
          <Route path="/seller/reviews" element={<Products />} />
          <Route path="/seller/settings" element={<Settings />} />
          <Route path="/seller/notifications" element={<Notifications />} />

          {/* Customer Routes */}
          <Route path="/customer/categories" element={<Categories />} />
          <Route path="/customer/cart" element={<Orders />} />
          <Route path="/customer/wishlist" element={<Products />} />
          <Route path="/customer/orders" element={<Orders />} />
          <Route path="/customer/addresses" element={<Settings />} />
          <Route path="/customer/payments" element={<Payments />} />
          <Route path="/customer/support" element={<Tickets />} />
          
          {/* Catch all */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
