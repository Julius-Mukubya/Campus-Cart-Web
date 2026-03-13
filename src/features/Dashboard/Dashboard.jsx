import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, getDocs, where, orderBy } from 'firebase/firestore';
import { db } from '../../config/firebase';
import DashboardLayout from '../../components/DashboardLayout';
import { createDummyOrder } from '../../utils/createDummyOrder';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import styles from './Dashboard.module.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [orderResult, setOrderResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalCustomers: 0,
    totalProducts: 0,
  });
  
  // Get user from localStorage
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    // Only fetch data if user exists
    if (user?.role) {
      fetchDashboardData();
    } else {
      // If no user, set loading to false with empty stats
      setStats({
        totalOrders: 0,
        totalRevenue: 0,
        totalCustomers: 0,
        totalProducts: 0,
      });
      setLoading(false);
    }
  }, []); // Remove user dependency to prevent infinite loops

  // Separate effect for user changes
  useEffect(() => {
    if (user?.role) {
      setLoading(true);
      fetchDashboardData();
    }
  }, [user?.role, user?.storeId]);

  const fetchDashboardData = async () => {
    setLoading(true);
    
    // For now, just set some default stats to get the dashboard working
    // TODO: Implement proper Firebase queries later
    setTimeout(() => {
      setStats({
        totalOrders: 1, // We know we have at least 1 from the dummy order
        totalRevenue: 66000, // From the dummy order
        totalCustomers: 1,
        totalProducts: 0,
      });
      setLoading(false);
    }, 500); // Small delay to simulate loading
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-UG', {
      style: 'currency',
      currency: 'UGX',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleCreateDummyOrder = async () => {
    setIsCreatingOrder(true);
    const result = await createDummyOrder();
    setOrderResult(result);
    setIsCreatingOrder(false);
    // Refresh data after creating order
    if (result?.success) {
      fetchDashboardData();
    }
  };

  if (loading) {
    return (
      <DashboardLayout pageTitle="">
        <div className={styles.dashboard}>
          <div className={styles.loadingContainer}>
            <LoadingSpinner />
            <p>Loading dashboard...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout pageTitle="">
      <div className={styles.dashboard}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Dashboard</h1>
            <p className={styles.subtitle}>
              {user?.role === 'seller' ? 'Your store overview' : 
               user?.role === 'staff' ? 'Staff dashboard' :
               'Platform overview'}
            </p>
          </div>
        </div>

        {/* Stats Cards - Same style as Payments/Analytics */}
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statIcon} style={{ background: '#e3f2fd' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1e88e5" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="8.5" cy="7" r="4"></circle>
                <polyline points="17 11 19 13 23 9"></polyline>
              </svg>
            </div>
            <div className={styles.statContent}>
              <p className={styles.statLabel}>Total Orders</p>
              <h3 className={styles.statValue}>{stats.totalOrders}</h3>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIcon} style={{ background: '#d4edda' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#28a745" strokeWidth="2">
                <line x1="12" y1="1" x2="12" y2="23"></line>
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
              </svg>
            </div>
            <div className={styles.statContent}>
              <p className={styles.statLabel}>Total Revenue</p>
              <h3 className={styles.statValue}>{formatCurrency(stats.totalRevenue)}</h3>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIcon} style={{ background: '#fff3cd' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="8.5" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </div>
            <div className={styles.statContent}>
              <p className={styles.statLabel}>Total Customers</p>
              <h3 className={styles.statValue}>{stats.totalCustomers}</h3>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIcon} style={{ background: '#e8daef' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8e44ad" strokeWidth="2">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                <line x1="12" y1="22.08" x2="12" y2="12"></line>
              </svg>
            </div>
            <div className={styles.statContent}>
              <p className={styles.statLabel}>Total Products</p>
              <h3 className={styles.statValue}>{stats.totalProducts}</h3>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className={styles.quickActionsSection}>
          <h3 className={styles.sectionTitle}>Quick Actions</h3>
          <div className={styles.quickActionsGrid}>
            <button 
              className={styles.actionButton}
              onClick={() => navigate('/orders')}
            >
              <div className={styles.actionIcon}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="8.5" cy="7" r="4"></circle>
                  <polyline points="17 11 19 13 23 9"></polyline>
                </svg>
              </div>
              <span className={styles.actionLabel}>View Orders</span>
            </button>

            {user?.role === 'seller' && (
              <button 
                className={styles.actionButton}
                onClick={() => navigate('/products')}
              >
                <div className={styles.actionIcon}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                  <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                  <line x1="12" y1="22.08" x2="12" y2="12"></line>
                </svg>
                </div>
                <span className={styles.actionLabel}>Manage Products</span>
              </button>
            )}

            <button 
              className={styles.actionButton}
              onClick={() => navigate('/analytics')}
            >
              <div className={styles.actionIcon}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
                </svg>
              </div>
              <span className={styles.actionLabel}>View Analytics</span>
            </button>

            <button 
              className={styles.actionButton}
              onClick={() => navigate('/payments')}
            >
              <div className={styles.actionIcon}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="1" x2="12" y2="23"></line>
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                </svg>
              </div>
              <span className={styles.actionLabel}>View Payments</span>
            </button>
            
            {/* Test Order Button - Only for admins */}
            {(user?.role === 'admin' || user?.role === 'superadmin') && (
              <button 
                className={styles.actionButton}
                onClick={handleCreateDummyOrder}
                style={{ borderColor: '#ff9800', color: '#ff9800' }}
              >
                <div className={styles.actionIcon} style={{ background: '#fff3cd', color: '#ff9800' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="8.5" cy="7" r="4"></circle>
                    <polyline points="17 11 19 13 23 9"></polyline>
                  </svg>
                </div>
                <span className={styles.actionLabel}>Create Test Order</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Loading Modal */}
      <Modal isOpen={isCreatingOrder} blocking={true}>
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <LoadingSpinner />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#1a1a1a', margin: '1rem 0 0.5rem 0' }}>
            Creating Test Order
          </h3>
          <p style={{ fontSize: '0.95rem', color: '#666', margin: 0 }}>
            Please wait...
          </p>
        </div>
      </Modal>

      {/* Success/Error Modal */}
      <Modal isOpen={orderResult !== null} onClose={() => setOrderResult(null)} showCloseButton={true}>
        <div style={{ textAlign: 'center', padding: '1.5rem' }}>
          {orderResult?.success ? (
            <>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#1a1a1a', margin: '0 0 0.5rem 0' }}>
                Order Created Successfully!
              </h3>
              <p style={{ fontSize: '0.95rem', color: '#666', margin: '0.5rem 0' }}>
                Order Number: <strong>{orderResult?.orderNumber}</strong>
              </p>
              <p style={{ fontSize: '0.95rem', color: '#666', margin: '0.5rem 0' }}>
                Total: <strong>{orderResult?.total?.toLocaleString()} UGX</strong>
              </p>
              <button
                onClick={() => {
                  setOrderResult(null);
                  navigate('/orders');
                }}
                style={{
                  marginTop: '1rem',
                  padding: '0.625rem 1.5rem',
                  backgroundColor: '#1e88e5',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.375rem',
                  fontSize: '0.9375rem',
                  fontWeight: 500,
                  cursor: 'pointer'
                }}
              >
                View Orders
              </button>
            </>
          ) : (
            <>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>❌</div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#1a1a1a', margin: '0 0 0.5rem 0' }}>
                Error Creating Order
              </h3>
              <p style={{ fontSize: '0.95rem', color: '#666', margin: 0 }}>
                {orderResult?.error || 'An error occurred'}
              </p>
            </>
          )}
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default Dashboard;
