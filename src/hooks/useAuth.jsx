import { useState, useEffect, createContext, useContext } from 'react';
import { useNavigate } from 'react-router-dom';

// Create Auth Context
const AuthContext = createContext(null);

// Mock authentication for now (will be replaced with Firebase later)
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in (from localStorage)
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    // Mock login - will be replaced with Firebase authentication
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Mock user data based on email
        let mockUser = null;
        
        if (email === 'superadmin@campuscart.com' && password === 'super123') {
          mockUser = { uid: '0', email, role: 'superadmin', name: 'Super Admin' };
        } else if (email === 'admin@campuscart.com' && password === 'admin123') {
          mockUser = { uid: '1', email, role: 'admin', name: 'Admin User' };
        } else if (email === 'coordinator@campuscart.com' && password === 'coord123') {
          mockUser = { uid: '2', email, role: 'staff', staffType: 'coordinator', name: 'Coordinator' };
        } else if (email === 'support@campuscart.com' && password === 'support123') {
          mockUser = { uid: '3', email, role: 'staff', staffType: 'support', name: 'Support Staff' };
        } else if (email === 'delivery@campuscart.com' && password === 'delivery123') {
          mockUser = { uid: '4', email, role: 'staff', staffType: 'delivery', name: 'Delivery Personnel' };
        } else if (email === 'seller@campuscart.com' && password === 'seller123') {
          mockUser = { uid: '5', email, role: 'seller', name: 'Seller User' };
        } else if (email === 'customer@campuscart.com' && password === 'customer123') {
          mockUser = { uid: '6', email, role: 'customer', name: 'Customer User' };
        } else {
          reject(new Error('Invalid email or password'));
          return;
        }

        setUser(mockUser);
        localStorage.setItem('user', JSON.stringify(mockUser));
        resolve(mockUser);
      }, 1000); // Simulate network delay
    });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const value = {
    user,
    login,
    logout,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use auth context
const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default useAuth;
