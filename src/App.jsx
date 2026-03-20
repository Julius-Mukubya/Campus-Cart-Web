import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider } from './hooks/useAuth.jsx';
import { initializePersistence } from './config/persistence';
import './utils/persistenceTest'; // Make test functions available globally
import './utils/addCategories'; // Make category functions available globally
import useAuth from './hooks/useAuth.jsx';
import { LoginPage } from './features/Auth';
import SignupPage from './features/Auth/SignupPage';
import { Dashboard } from './features/Dashboard';
import { Profile } from './features/Profile';
import Users from './features/Users/Users';
import Sellers from './features/Sellers/Sellers';
import Orders from './features/Orders/Orders';
import OrderDetails from './features/Orders/OrderDetails';
import Payments from './features/Payments/Payments';
import TransactionDetails from './features/Payments/TransactionDetails';
import Analytics from './features/Analytics/Analytics';
import Settings from './features/Settings/Settings';
import Setup from './features/Setup/Setup';
import Categories from './features/Categories/Categories';
import AddCategory from './features/Categories/AddCategory';
import EditCategory from './features/Categories/EditCategory';
import ViewCategory from './features/Categories/ViewCategory';
import Products from './features/Products/Products';
import Tickets from './features/Tickets/Tickets';
import Delivery from './features/Delivery/Delivery';
import Locations from './features/Locations/Locations';
import Notifications from './features/Notifications/Notifications';
import './App.css';

// Protected Route Component - blocks customers from accessing dashboard
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect customers away from dashboard
  if (user.role === 'customer') {
    return (
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '100vh',
        padding: '2rem',
        textAlign: 'center'
      }}>
        <h1>Access Restricted</h1>
        <p>Customers do not have access to the admin dashboard.</p>
        <p>This is a management portal for sellers, staff, and administrators.</p>
        <button 
          onClick={() => window.location.href = '/login'}
          style={{
            marginTop: '1rem',
            padding: '0.75rem 1.5rem',
            background: '#1e88e5',
            color: 'white',
            border: 'none',
            borderRadius: '0.5rem',
            cursor: 'pointer',
            fontSize: '1rem'
          }}
        >
          Back to Login
        </button>
      </div>
    );
  }

  return children;
};

function App() {
  // Initialize persistence when app starts
  useEffect(() => {
    initializePersistence();
  }, []);

  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          
          {/* Protected Routes - No customer access */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/users" element={<ProtectedRoute><Users /></ProtectedRoute>} />
          <Route path="/sellers" element={<ProtectedRoute><Sellers /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
          <Route path="/orders/:orderId" element={<ProtectedRoute><OrderDetails /></ProtectedRoute>} />
          <Route path="/payments" element={<ProtectedRoute><Payments /></ProtectedRoute>} />
          <Route path="/payments/:transactionId" element={<ProtectedRoute><TransactionDetails /></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          <Route path="/setup" element={<ProtectedRoute><Setup /></ProtectedRoute>} />
          <Route path="/categories" element={<ProtectedRoute><Categories /></ProtectedRoute>} />
          <Route path="/categories/add" element={<ProtectedRoute><AddCategory /></ProtectedRoute>} />
          <Route path="/categories/:categoryId" element={<ProtectedRoute><ViewCategory /></ProtectedRoute>} />
          <Route path="/categories/:categoryId/edit" element={<ProtectedRoute><EditCategory /></ProtectedRoute>} />
          <Route path="/products" element={<ProtectedRoute><Products /></ProtectedRoute>} />
          <Route path="/tickets" element={<ProtectedRoute><Tickets /></ProtectedRoute>} />
          <Route path="/delivery" element={<ProtectedRoute><Delivery /></ProtectedRoute>} />
          <Route path="/locations" element={<ProtectedRoute><Locations /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
          
          {/* Catch all */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
