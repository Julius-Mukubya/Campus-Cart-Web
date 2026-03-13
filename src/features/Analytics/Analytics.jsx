import { useState, useEffect } from 'react';
import { collection, query, getDocs, where, orderBy } from 'firebase/firestore';
import { db } from '../../config/firebase';
import useAuth from '../../hooks/useAuth';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import styles from './Analytics.module.css';

const Analytics = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalCustomers: 0,
    totalProducts: 0,
    ordersByStatus: {},
    revenueByMonth: [],
    topProducts: [],
    recentOrders: [],
  });

  useEffect(() => {
    fetchAnalytics();
  }, [user]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      // Fetch orders
      let ordersQuery = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
      
      if (user?.role === 'seller' && user?.storeId) {
        ordersQuery = query(
          collection(db, 'orders'),
          where('items', 'array-contains', { storeId: user.storeId }),
          orderBy('createdAt', 'desc')
        );
      }

      const ordersSnapshot = await getDocs(ordersQuery);
      const orders = ordersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
      }));

      // Calculate analytics
      const totalOrders = orders.length;
      const totalRevenue = orders
        .filter(o => o.paymentStatus === 'paid')
        .reduce((sum, o) => sum + (o.total || 0), 0);

      // Orders by status
      const ordersByStatus = orders.reduce((acc, order) => {
        const status = order.status || 'unknown';
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, {});

      // Revenue by month (last 6 months)
      const revenueByMonth = calculateRevenueByMonth(orders);

      // Top products (from order items)
      const topProducts = calculateTopProducts(orders);

      // Get unique customers
      const uniqueCustomers = new Set(orders.map(o => o.customerId)).size;

      // Fetch products count
      let productsQuery = collection(db, 'products');
      if (user?.role === 'seller' && user?.storeId) {
        productsQuery = query(collection(db, 'products'), where('storeId', '==', user.storeId));
      }
      const productsSnapshot = await getDocs(productsQuery);

      setAnalytics({
        totalOrders,
        totalRevenue,
        totalCustomers: uniqueCustomers,
        totalProducts: productsSnapshot.size,
        ordersByStatus,
        revenueByMonth,
        topProducts,
        recentOrders: orders.slice(0, 5),
      });

      setLoading(false);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      setLoading(false);
    }
  };

  const calculateRevenueByMonth = (orders) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentDate = new Date();
    const last6Months = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const monthName = months[date.getMonth()];
      const year = date.getFullYear();
      
      const revenue = orders
        .filter(o => {
          if (!o.createdAt || o.paymentStatus !== 'paid') return false;
          const orderDate = o.createdAt;
          return orderDate.getMonth() === date.getMonth() && 
                 orderDate.getFullYear() === date.getFullYear();
        })
        .reduce((sum, o) => sum + (o.total || 0), 0);

      last6Months.push({
        month: `${monthName} ${year}`,
        revenue,
      });
    }

    return last6Months;
  };

  const calculateTopProducts = (orders) => {
    const productMap = {};

    orders.forEach(order => {
      order.items?.forEach(item => {
        if (!productMap[item.productId]) {
          productMap[item.productId] = {
            name: item.productName,
            quantity: 0,
            revenue: 0,
          };
        }
        productMap[item.productId].quantity += item.quantity;
        productMap[item.productId].revenue += item.subtotal;
      });
    });

    return Object.values(productMap)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-UG', {
      style: 'currency',
      currency: 'UGX',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Intl.DateTimeFormat('en-UG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  };

  if (loading) {
    return (
      <DashboardLayout pageTitle="">
        <div className={styles.container}>
          <div className={styles.loadingContainer}>
            <LoadingSpinner />
            <p>Loading analytics...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout pageTitle="">
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Analytics & Insights</h1>
            <p className={styles.subtitle}>
              {user?.role === 'seller' ? 'Your store performance metrics' : 'Platform analytics and insights'}
            </p>
          </div>
        </div>

        {/* Stats Cards */}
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
              <h3 className={styles.statValue}>{analytics.totalOrders}</h3>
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
              <h3 className={styles.statValue}>{formatCurrency(analytics.totalRevenue)}</h3>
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
              <h3 className={styles.statValue}>{analytics.totalCustomers}</h3>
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
              <h3 className={styles.statValue}>{analytics.totalProducts}</h3>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className={styles.chartsGrid}>
          {/* Revenue Chart */}
          <div className={styles.chartCard}>
            <h3 className={styles.chartTitle}>Revenue Trend (Last 6 Months)</h3>
            <div className={styles.barChart}>
              {analytics.revenueByMonth.map((data, index) => {
                const maxRevenue = Math.max(...analytics.revenueByMonth.map(d => d.revenue));
                const height = maxRevenue > 0 ? (data.revenue / maxRevenue) * 100 : 0;
                
                return (
                  <div key={index} className={styles.barWrapper}>
                    <div className={styles.barContainer}>
                      <div 
                        className={styles.bar}
                        style={{ height: `${height}%` }}
                        title={formatCurrency(data.revenue)}
                      >
                        <span className={styles.barValue}>{formatCurrency(data.revenue)}</span>
                      </div>
                    </div>
                    <span className={styles.barLabel}>{data.month}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Orders by Status */}
          <div className={styles.chartCard}>
            <h3 className={styles.chartTitle}>Orders by Status</h3>
            <div className={styles.statusList}>
              {Object.entries(analytics.ordersByStatus).map(([status, count]) => (
                <div key={status} className={styles.statusItem}>
                  <div className={styles.statusInfo}>
                    <span className={styles.statusName}>{status.replace(/_/g, ' ')}</span>
                    <span className={styles.statusCount}>{count}</span>
                  </div>
                  <div className={styles.statusBar}>
                    <div 
                      className={styles.statusBarFill}
                      style={{ 
                        width: `${(count / analytics.totalOrders) * 100}%`,
                        background: getStatusColor(status)
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Products */}
        <div className={styles.tableCard}>
          <h3 className={styles.tableTitle}>Top Selling Products</h3>
          {analytics.topProducts.length === 0 ? (
            <p className={styles.emptyMessage}>No product data available</p>
          ) : (
            <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Product Name</th>
                    <th>Quantity Sold</th>
                    <th>Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.topProducts.map((product, index) => (
                    <tr key={index}>
                      <td>{product.name}</td>
                      <td>{product.quantity}</td>
                      <td className={styles.revenue}>{formatCurrency(product.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className={styles.tableCard}>
          <h3 className={styles.tableTitle}>Recent Orders</h3>
          {analytics.recentOrders.length === 0 ? (
            <p className={styles.emptyMessage}>No recent orders</p>
          ) : (
            <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Order Number</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className={styles.orderNumber}>{order.orderNumber}</td>
                      <td>{order.customerName}</td>
                      <td className={styles.revenue}>{formatCurrency(order.total)}</td>
                      <td>
                        <span className={styles.statusBadge}>
                          {order.status?.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td>{formatDate(order.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

const getStatusColor = (status) => {
  const colors = {
    pending: '#f59e0b',
    vendor_approved: '#10b981',
    assigned_for_pickup: '#3b82f6',
    picked_up: '#6366f1',
    at_hq: '#8b5cf6',
    packaged: '#ec4899',
    assigned_for_delivery: '#14b8a6',
    out_for_delivery: '#06b6d4',
    delivered: '#22c55e',
    cancelled: '#ef4444',
  };
  return colors[status] || '#6b7280';
};

export default Analytics;
