import { useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import Modal from '../../components/Modal';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import styles from './StoreTable.module.css';

const StoreTable = ({ stores, onView, onRefresh }) => {
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showSuspendModal, setShowSuspendModal] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [loading, setLoading] = useState(false);
  const getStatusBadgeClass = (status) => {
    const classes = {
      pending: styles.pending,
      approved: styles.approved,
      suspended: styles.suspended,
      rejected: styles.rejected,
    };
    return `${styles.statusBadge} ${classes[status] || ''}`;
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'Pending',
      approved: 'Approved',
      suspended: 'Suspended',
      rejected: 'Rejected',
    };
    return labels[status] || status;
  };

  const handleQuickApprove = async (e, store) => {
    e.stopPropagation();
    setSelectedStore(store);
    setShowApproveModal(true);
  };

  const handleApproveConfirm = async () => {
    if (!selectedStore) return;

    setLoading(true);
    try {
      const storeRef = doc(db, 'stores', selectedStore.id);
      await updateDoc(storeRef, {
        status: 'approved',
        updatedAt: new Date()
      });
      setShowApproveModal(false);
      setSelectedStore(null);
      onRefresh();
    } catch (error) {
      console.error('Error approving store:', error);
      alert('Failed to approve store');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickSuspend = async (e, store) => {
    e.stopPropagation();
    setSelectedStore(store);
    setShowSuspendModal(true);
  };

  const handleSuspendConfirm = async () => {
    if (!selectedStore) return;

    setLoading(true);
    try {
      const storeRef = doc(db, 'stores', selectedStore.id);
      await updateDoc(storeRef, {
        status: 'suspended',
        updatedAt: new Date()
      });
      setShowSuspendModal(false);
      setSelectedStore(null);
      onRefresh();
    } catch (error) {
      console.error('Error suspending store:', error);
      alert('Failed to suspend store');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-UG', {
      style: 'currency',
      currency: 'UGX',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

  if (stores.length === 0) {
    return (
      <div className={styles.emptyState}>
        <p>No stores found</p>
      </div>
    );
  }

  return (
    <>
      <div className={styles.tableContainer}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Store</th>
            <th>Contact</th>
            <th>Products</th>
            <th>Revenue</th>
            <th>Rating</th>
            <th>Status</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {stores.map((store) => (
            <tr key={store.id} onClick={() => onView(store)} className={styles.clickableRow}>
              <td>
                <div className={styles.storeCell}>
                  {store.logo ? (
                    <img 
                      src={store.logo} 
                      alt={store.storeName}
                      className={styles.storeLogo}
                    />
                  ) : (
                    <div className={styles.logoPlaceholder}>
                      {store.storeName?.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className={styles.storeName}>{store.storeName}</div>
                    {store.description && (
                      <div className={styles.storeDesc}>{store.description.substring(0, 40)}...</div>
                    )}
                  </div>
                </div>
              </td>
              <td>
                <div className={styles.contactCell}>
                  <div>{store.email || 'N/A'}</div>
                  <div className={styles.phone}>{store.phone || 'N/A'}</div>
                </div>
              </td>
              <td>{store.totalProducts || 0}</td>
              <td>{formatCurrency(store.totalRevenue)}</td>
              <td>
                <div className={styles.ratingCell}>
                  <span className={styles.ratingValue}>
                    {store.rating ? store.rating.toFixed(1) : '0.0'}
                  </span>
                  <span className={styles.ratingCount}>
                    ({store.totalReviews || 0})
                  </span>
                </div>
              </td>
              <td>
                <span className={getStatusBadgeClass(store.status)}>
                  {getStatusLabel(store.status)}
                </span>
              </td>
              <td>{formatDate(store.createdAt)}</td>
              <td>
                <div className={styles.actions} onClick={(e) => e.stopPropagation()}>
                  <button 
                    className={styles.actionBtn}
                    onClick={() => onView(store)}
                    title="View details"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <circle cx="12" cy="12" r="3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                  {store.status === 'pending' && (
                    <button 
                      className={`${styles.actionBtn} ${styles.approve}`}
                      onClick={(e) => handleQuickApprove(e, store)}
                      title="Quick approve"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <polyline points="20 6 9 17 4 12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                  )}
                  {store.status === 'approved' && (
                    <button 
                      className={`${styles.actionBtn} ${styles.suspend}`}
                      onClick={(e) => handleQuickSuspend(e, store)}
                      title="Suspend store"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <circle cx="12" cy="12" r="10" strokeWidth="2"/>
                        <line x1="15" y1="9" x2="9" y2="15" strokeWidth="2" strokeLinecap="round"/>
                        <line x1="9" y1="9" x2="15" y2="15" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    {/* Approve Confirmation Modal */}
    <Modal isOpen={showApproveModal} onClose={() => setShowApproveModal(false)}>
      <div className={styles.confirmModal}>
        <div className={styles.confirmIcon}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#4caf50">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <polyline points="22 4 12 14.01 9 11.01" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <h3 className={styles.confirmTitle}>Approve Store</h3>
        <p className={styles.confirmText}>
          Are you sure you want to approve <strong>{selectedStore?.storeName}</strong>? 
          The seller will be able to start selling products.
        </p>
        <div className={styles.confirmActions}>
          <Button 
            variant="secondary" 
            onClick={() => setShowApproveModal(false)}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleApproveConfirm}
            disabled={loading}
            style={{ backgroundColor: '#4caf50' }}
          >
            {loading ? <LoadingSpinner size="small" /> : 'Approve Store'}
          </Button>
        </div>
      </div>
    </Modal>

    {/* Suspend Confirmation Modal */}
    <Modal isOpen={showSuspendModal} onClose={() => setShowSuspendModal(false)}>
      <div className={styles.confirmModal}>
        <div className={styles.confirmIcon}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#ef4444">
            <circle cx="12" cy="12" r="10" strokeWidth="2"/>
            <line x1="15" y1="9" x2="9" y2="15" strokeWidth="2" strokeLinecap="round"/>
            <line x1="9" y1="9" x2="15" y2="15" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
        <h3 className={styles.confirmTitle}>Suspend Store</h3>
        <p className={styles.confirmText}>
          Are you sure you want to suspend <strong>{selectedStore?.storeName}</strong>? 
          The seller will not be able to sell products until reactivated.
        </p>
        <div className={styles.confirmActions}>
          <Button 
            variant="secondary" 
            onClick={() => setShowSuspendModal(false)}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSuspendConfirm}
            disabled={loading}
            style={{ backgroundColor: '#ef4444' }}
          >
            {loading ? <LoadingSpinner size="small" /> : 'Suspend Store'}
          </Button>
        </div>
      </div>
    </Modal>
  </>
  );
};

export default StoreTable;
