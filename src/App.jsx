import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth.jsx';
import { LoginPage } from './features/Auth';
import SignupPage from './features/Auth/SignupPage';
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
          <Route path="/signup" element={<SignupPage />} />
          
          {/* Main Routes - Shared by all roles */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/users" element={<Users />} />
          <Route path="/sellers" element={<Sellers />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/payments" element={<Payments />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/products" element={<Products />} />
          <Route path="/tickets" element={<Tickets />} />
          <Route path="/delivery" element={<Delivery />} />
          <Route path="/locations" element={<Locations />} />
          <Route path="/notifications" element={<Notifications />} />
          
          {/* Catch all */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
