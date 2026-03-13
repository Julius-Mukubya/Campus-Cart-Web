import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, where, getDocs } from 'firebase/firestore';
import { db } from '../../config/firebase';
import useAuth from '../../hooks/useAuth';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import styles from './Payments.module.css';

const Payments = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    pendingPayments: 0,
    completedPayments: 0,
    failedPayments: 0,
  });

  useEffect(() => {
    fetchTransactions();
  }, [user, statusFilter]);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      // Fetch orders to calculate payment stats
      let ordersQuery = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
      
      // Filter by user role
      if (user?.role === 'seller' && user?.storeId) {
        ordersQuery = query(
          collection(db, 'orders'),
          where('items', 'array-contains', { storeId: user.storeId }),
          orderBy('createdAt', 'desc')
        );
      }

      const unsubscribe = onSnapshot(ordersQuery, (snapshot) => {
        const ordersData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
        }));

        // Calculate stats
        const totalRev = ordersData
          .filter(o => o.paymentStatus === 'paid')
          .reduce((sum, o) => sum + (o.total || 0), 0);
        
        const pending = ordersData.filter(o => o.paymentStatus === 'pending').length;
        const completed = ordersData.filter(o => o.paymentStatus === 'paid').length;
        const failed = ordersData.filter(o => o.paymentStatus === 'failed').length;

        setStats({
          totalRevenue: totalRev,
          pendingPayments: pending,
          completedPayments: completed,
          failedPayments: failed,
        });

        setTransactions(ordersData);
        setLoading(false);
      });

      return () => unsubscribe();
    } catch (error) {
      console.error('Error fetching transactions:', error);
      setLoading(false);
    }
  };

  const filteredTransactions = transactions.filter(transaction => {
    const matchesStatus = statusFilter === 'all' || transaction.paymentStatus === statusFilter;
    const matchesSearch = 
      transaction.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.paymentDetails?.transactionId?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesStatus && matchesSearch;
  });

  const handleViewTransaction = (transaction) => {
    setSelectedTransaction(transaction);
    setShowDetailsModal(true);
  };

  const handleCloseModal = () => {
    setShowDetailsModal(false);
    setSelectedTransaction(null);
  };

  const getPaymentBadgeClass = (status) => {
    const statusMap = {
      paid: styles.statusPaid,
      pending: styles.statusPending,
      failed: styles.statusFailed,
      refunded: styles.statusRefunded,
    };
    return statusMap[status] || styles.statusDefault;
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
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  if (loading) {
    return (
      <DashboardLayout pageTitle="">
        <div className={styles.container}>
          <div className={styles.loadingContainer}>
            <LoadingSpinner />
            <p>Loading payments...</p>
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
            <h1 className={styles.title}>Payments & Transactions</h1>
            <p className={styles.subtitle}>
              {user?.role === 'seller' ? 'Track your earnings and payouts' : 'Manage payment transactions'}
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statIcon} style={{ background: '#e3f2fd' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1e88e5" strokeWidth="2">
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
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
            </div>
            <div className={styles.statContent}>
              <p className={styles.statLabel}>Pending</p>
              <h3 className={styles.statValue}>{stats.pendingPayments}</h3>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIcon} style={{ background: '#d4edda' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#28a745" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
            </div>
            <div className={styles.statContent}>
              <p className={styles.statLabel}>Completed</p>
              <h3 className={styles.statValue}>{stats.completedPayments}</h3>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIcon} style={{ background: '#f8d7da' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#dc3545" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="15" y1="9" x2="9" y2="15"></line>
                <line x1="9" y1="9" x2="15" y2="15"></line>
              </svg>
            </div>
            <div className={styles.statContent}>
              <p className={styles.statLabel}>Failed</p>
              <h3 className={styles.statValue}>{stats.failedPayments}</h3>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className={styles.filters}>
          <input
            type="text"
            placeholder="Search by order number, customer, or transaction ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={styles.filterSelect}
          >
            <option value="all">All Status</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        {/* Transactions Table */}
        {filteredTransactions.length === 0 ? (
          <div className={styles.emptyState}>
            <p>No transactions found</p>
          </div>
        ) : (
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Order Number</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Payment Method</th>
                  <th>Transaction ID</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map(transaction => (
                  <tr key={transaction.id}>
                    <td>
                      <span className={styles.orderNumber}>{transaction.orderNumber}</span>
                    </td>
                    <td>{transaction.customerName}</td>
                    <td className={styles.amount}>{formatCurrency(transaction.total)}</td>
                    <td>
                      <span className={styles.paymentMethod}>
                        {transaction.paymentMethod?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td>
                      <span className={styles.transactionId}>
                        {transaction.paymentDetails?.transactionId || 'N/A'}
                      </span>
                    </td>
                    <td>
                      <span className={`${styles.statusBadge} ${getPaymentBadgeClass(transaction.paymentStatus)}`}>
                        {transaction.paymentStatus}
                      </span>
                    </td>
                    <td>{formatDate(transaction.createdAt)}</td>
                    <td>
                      <button
                        className={styles.actionBtn}
                        onClick={() => handleViewTransaction(transaction)}
                        title="View details"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <circle cx="12" cy="12" r="3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Transaction Details Modal */}
        <Modal isOpen={showDetailsModal} onClose={handleCloseModal} showCloseButton>
          {selectedTransaction && (
            <div className={styles.modalBody}>
              <h2 className={styles.modalTitle}>Transaction Details</h2>
              
              <div className={styles.section}>
                <h3>Payment Information</h3>
                <div className={styles.infoGrid}>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Order Number:</span>
                    <span className={styles.infoValue}>{selectedTransaction.orderNumber}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Transaction ID:</span>
                    <span className={styles.infoValue}>{selectedTransaction.paymentDetails?.transactionId || 'N/A'}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Payment Method:</span>
                    <span className={styles.infoValue}>{selectedTransaction.paymentMethod?.replace(/_/g, ' ')}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Provider:</span>
                    <span className={styles.infoValue}>{selectedTransaction.paymentDetails?.provider || 'N/A'}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Status:</span>
                    <span className={`${styles.statusBadge} ${getPaymentBadgeClass(selectedTransaction.paymentStatus)}`}>
                      {selectedTransaction.paymentStatus}
                    </span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Payment Date:</span>
                    <span className={styles.infoValue}>{formatDate(selectedTransaction.paymentDetails?.paidAt)}</span>
                  </div>
                </div>
              </div>

              <div className={styles.section}>
                <h3>Amount Breakdown</h3>
                <div className={styles.summaryBox}>
                  <div className={styles.summaryRow}>
                    <span>Subtotal:</span>
                    <span>{formatCurrency(selectedTransaction.subtotal)}</span>
                  </div>
                  <div className={styles.summaryRow}>
                    <span>Shipping Fee:</span>
                    <span>{formatCurrency(selectedTransaction.shippingFee)}</span>
                  </div>
                  {selectedTransaction.discount > 0 && (
                    <div className={styles.summaryRow}>
                      <span>Discount:</span>
                      <span>-{formatCurrency(selectedTransaction.discount)}</span>
                    </div>
                  )}
                  <div className={`${styles.summaryRow} ${styles.totalRow}`}>
                    <span><strong>Total Amount:</strong></span>
                    <span><strong>{formatCurrency(selectedTransaction.total)}</strong></span>
                  </div>
                </div>
              </div>

              <div className={styles.section}>
                <h3>Customer Information</h3>
                <div className={styles.infoGrid}>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Name:</span>
                    <span className={styles.infoValue}>{selectedTransaction.customerName}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Email:</span>
                    <span className={styles.infoValue}>{selectedTransaction.customerEmail}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Phone:</span>
                    <span className={styles.infoValue}>{selectedTransaction.customerPhone}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </DashboardLayout>
  );
};

export default Payments;
