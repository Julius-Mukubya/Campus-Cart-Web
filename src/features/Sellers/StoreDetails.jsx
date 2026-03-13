import { useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import Modal from '../../components/Modal';
import styles from './StoreDetails.module.css';

const StoreDetails = ({ store, onClose, onUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showSuspendModal, setShowSuspendModal] = useState(false);
  const [showReactivateModal, setShowReactivateModal] = useState(false);

  if (!store) return null;

  const handleApprove = async () => {
    setShowApproveModal(false);
    setLoading(true);
    setError('');

    try {
      const storeRef = doc(db, 'stores', store.id);
      await updateDoc(storeRef, {
        status: 'approved',
        updatedAt: new Date()
      });
      onUpdate();
    } catch (err) {
      console.error('Error approving store:', err);
      setError('Failed to approve store');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      setError('Please provide a rejection reason');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const storeRef = doc(db, 'stores', store.id);
      await updateDoc(storeRef, {
        status: 'rejected',
        rejectionReason: rejectionReason,
        updatedAt: new Date()
      });
      onUpdate();
    } catch (err) {
      console.error('Error rejecting store:', err);
      setError('Failed to reject store');
    } finally {
      setLoading(false);
    }
  };

  const handleSuspend = async () => {
    setShowSuspendModal(false);
    setLoading(true);
    setError('');

    try {
      const storeRef = doc(db, 'stores', store.id);
      await updateDoc(storeRef, {
        status: 'suspended',
        updatedAt: new Date()
      });
      onUpdate();
    } catch (err) {
      console.error('Error suspending store:', err);
      setError('Failed to suspend store');
    } finally {
      setLoading(false);
    }
  };

  const handleReactivate = async () => {
    setShowReactivateModal(false);
    setLoading(true);
    setError('');

    try {
      const storeRef = doc(db, 'stores', store.id);
      await updateDoc(storeRef, {
        status: 'approved',
        updatedAt: new Date()
      });
      onUpdate();
    } catch (err) {
      console.error('Error reactivating store:', err);
      setError('Failed to reactivate store');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-UG', {
      style: 'currency',
      currency: 'UGX',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ff9800',
      approved: '#4caf50',
      suspended: '#ef4444',
      rejected: '#9e9e9e',
    };
    return colors[status] || '#757575';
  };

  return (
    <>
      <div className={styles.detailsContainer}>
      <div className={styles.header}>
        <div className={styles.storeHeader}>
          {store.logo ? (
            <img src={store.logo} alt={store.storeName} className={styles.storeLogo} />
          ) : (
            <div className={styles.logoPlaceholder}>
              {store.storeName?.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h2 className={styles.storeName}>{store.storeName}</h2>
            <span 
              className={styles.statusBadge}
              style={{ backgroundColor: getStatusColor(store.status) }}
            >
              {store.status?.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      <div className={styles.content}>
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Store Information</h3>
          <div className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <span className={styles.label}>Description:</span>
              <span className={styles.value}>{store.description || 'N/A'}</span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.label}>Email:</span>
              <span className={styles.value}>{store.email || 'N/A'}</span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.label}>Phone:</span>
              <span className={styles.value}>{store.phone || 'N/A'}</span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.label}>Tax ID:</span>
              <span className={styles.value}>{store.taxId || 'N/A'}</span>
            </div>
          </div>
        </div>

        {store.address && (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Address</h3>
            <div className={styles.address}>
              {store.address.addressLine1}<br />
              {store.address.addressLine2 && <>{store.address.addressLine2}<br /></>}
              {store.address.city}, {store.address.state} {store.address.postalCode}
            </div>
          </div>
        )}

        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Statistics</h3>
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <div className={styles.statValue}>{store.totalProducts || 0}</div>
              <div className={styles.statLabel}>Products</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statValue}>{store.totalSales || 0}</div>
              <div className={styles.statLabel}>Sales</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statValue}>{formatCurrency(store.totalRevenue)}</div>
              <div className={styles.statLabel}>Revenue</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statValue}>
                {store.rating ? store.rating.toFixed(1) : '0.0'} ⭐
              </div>
              <div className={styles.statLabel}>{store.totalReviews || 0} Reviews</div>
            </div>
          </div>
        </div>

        {store.businessLicense && (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Business License</h3>
            <a 
              href={store.businessLicense} 
              target="_blank" 
              rel="noopener noreferrer"
              className={styles.documentLink}
            >
              View Business License Document
            </a>
          </div>
        )}

        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Timeline</h3>
          <div className={styles.timeline}>
            <div className={styles.timelineItem}>
              <span className={styles.label}>Created:</span>
              <span className={styles.value}>{formatDate(store.createdAt)}</span>
            </div>
            <div className={styles.timelineItem}>
              <span className={styles.label}>Last Updated:</span>
              <span className={styles.value}>{formatDate(store.updatedAt)}</span>
            </div>
          </div>
        </div>

        {store.status === 'rejected' && store.rejectionReason && (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Rejection Reason</h3>
            <div className={styles.rejectionReason}>{store.rejectionReason}</div>
          </div>
        )}
      </div>

      <div className={styles.actions}>
        {store.status === 'pending' && (
          <>
            {!showRejectForm ? (
              <>
                <Button variant="secondary" onClick={() => setShowRejectForm(true)} disabled={loading}>
                  Reject
                </Button>
                <Button onClick={() => setShowApproveModal(true)} disabled={loading}>
                  Approve Store
                </Button>
              </>
            ) : (
              <div className={styles.rejectForm}>
                <textarea
                  placeholder="Enter rejection reason..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className={styles.textarea}
                  rows="3"
                />
                <div className={styles.rejectActions}>
                  <Button variant="secondary" onClick={() => setShowRejectForm(false)} disabled={loading}>
                    Cancel
                  </Button>
                  <Button onClick={handleReject} disabled={loading} style={{ backgroundColor: '#ef4444' }}>
                    {loading ? <LoadingSpinner size="small" /> : 'Confirm Rejection'}
                  </Button>
                </div>
              </div>
            )}
          </>
        )}

        {store.status === 'approved' && (
          <Button onClick={() => setShowSuspendModal(true)} disabled={loading}>
            Suspend Store
          </Button>
        )}

        {(store.status === 'suspended' || store.status === 'rejected') && (
          <Button onClick={() => setShowReactivateModal(true)} disabled={loading}>
            Reactivate Store
          </Button>
        )}

        <Button variant="secondary" onClick={onClose} disabled={loading}>
          Close
        </Button>
      </div>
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
          Are you sure you want to approve <strong>{store.storeName}</strong>? 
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
            onClick={handleApprove}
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
          Are you sure you want to suspend <strong>{store.storeName}</strong>? 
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
            onClick={handleSuspend}
            disabled={loading}
            style={{ backgroundColor: '#ef4444' }}
          >
            {loading ? <LoadingSpinner size="small" /> : 'Suspend Store'}
          </Button>
        </div>
      </div>
    </Modal>

    {/* Reactivate Confirmation Modal */}
    <Modal isOpen={showReactivateModal} onClose={() => setShowReactivateModal(false)}>
      <div className={styles.confirmModal}>
        <div className={styles.confirmIcon}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#4caf50">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <polyline points="22 4 12 14.01 9 11.01" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <h3 className={styles.confirmTitle}>Reactivate Store</h3>
        <p className={styles.confirmText}>
          Are you sure you want to reactivate <strong>{store.storeName}</strong>? 
          The seller will be able to sell products again.
        </p>
        <div className={styles.confirmActions}>
          <Button 
            variant="secondary" 
            onClick={() => setShowReactivateModal(false)}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleReactivate}
            disabled={loading}
            style={{ backgroundColor: '#4caf50' }}
          >
            {loading ? <LoadingSpinner size="small" /> : 'Reactivate Store'}
          </Button>
        </div>
      </div>
    </Modal>
  </>
  );
};

export default StoreDetails;
