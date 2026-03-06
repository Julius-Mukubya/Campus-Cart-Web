import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth.jsx';
import { LoginPage } from './features/Auth';
import { SuperAdminDashboard } from './features/SuperAdmin';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginPage />} />
          
          {/* Super Admin Routes */}
          <Route path="/superadmin/dashboard" element={<SuperAdminDashboard />} />
          
          {/* Placeholder routes - will be created later */}
          <Route path="/admin/dashboard" element={<div style={{ padding: '2rem' }}>Admin Dashboard (Coming Soon)</div>} />
          <Route path="/coordinator/dashboard" element={<div style={{ padding: '2rem' }}>Coordinator Dashboard (Coming Soon)</div>} />
          <Route path="/support/dashboard" element={<div style={{ padding: '2rem' }}>Support Dashboard (Coming Soon)</div>} />
          <Route path="/delivery/dashboard" element={<div style={{ padding: '2rem' }}>Delivery Dashboard (Coming Soon)</div>} />
          <Route path="/seller/dashboard" element={<div style={{ padding: '2rem' }}>Seller Dashboard (Coming Soon)</div>} />
          <Route path="/customer/home" element={<div style={{ padding: '2rem' }}>Customer Home (Coming Soon)</div>} />
          <Route path="/dashboard" element={<div style={{ padding: '2rem' }}>Dashboard (Coming Soon)</div>} />
          
          {/* Catch all */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
