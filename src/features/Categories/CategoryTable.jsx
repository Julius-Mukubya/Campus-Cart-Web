import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../config/firebase';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import styles from './CategoryTable.module.css';

const CategoryTable = ({ categories, onRefresh }) => {
  const navigate = useNavigate();
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [newStatus, setNewStatus] = useState(false);
  const [updating, setUpdating] = useState(false);

  const handleStatusChange = (category, status) => {
    setSelectedCategory(category);
    setNewStatus(status);
    setShowStatusModal(true);
  };

  const confirmStatusChange = async () => {
    if (!selectedCategory) return;

    setUpdating(true);
    try {
      await updateDoc(doc(db, 'categories', selectedCategory.id), {
        isActive: newStatus,
        updatedAt: serverTimestamp()
      });
      setShowStatusModal(false);
      onRefresh();
    } catch (error) {
      console.error('Error updating category status:', error);
    } finally {
      setUpdating(false);
    }
  };

  if (categories.length === 0) {
    return (
      <div className={styles.emptyState}>
        <p>No categories found</p>
        <p>Click "Add Category" to create your first category</p>
      </div>
    );
  }

  return (
    <>
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Category</th>
              <th>Description</th>
              <th>Order</th>
              <th>Products</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(category => (
              <tr key={category.id}>
                <td>
                  <div className={styles.categoryCell}>
                    {category.image ? (
                      <img 
                        src={category.image} 
                        alt={category.name}
                        className={styles.categoryImage}
                      />
                    ) : (
                      <div className={styles.noImage}>
                        {category.icon || '📁'}
                      </div>
                    )}
                    <div className={styles.categoryName}>{category.name}</div>
                  </div>
                </td>
                <td>
                  <div className={styles.description}>
                    {category.description || 'No description'}
                  </div>
                </td>
                <td>{category.sortOrder || category.order || '-'}</td>
                <td>{category.productCount || 0}</td>
                <td>
                  <span 
                    className={styles.statusBadge}
                    style={{ backgroundColor: category.isActive ? '#4caf50' : '#9e9e9e' }}
                  >
                    {category.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <div className={styles.actions}>
                    <button
                      className={styles.actionBtn}
                      onClick={() => navigate(`/categories/${category.id}`)}
                      title="View details"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <circle cx="12" cy="12" r="3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                    
                    <button
                      className={styles.actionBtn}
                      onClick={() => navigate(`/categories/${category.id}/edit`)}
                      title="Edit category"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>

                    {category.isActive ? (
                      <button
                        className={`${styles.actionBtn} ${styles.deactivateBtn}`}
                        onClick={() => handleStatusChange(category, false)}
                        title="Deactivate category"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <circle cx="12" cy="12" r="10" strokeWidth="2"/>
                          <line x1="15" y1="9" x2="9" y2="15" strokeWidth="2" strokeLinecap="round"/>
                          <line x1="9" y1="9" x2="15" y2="15" strokeWidth="2" strokeLinecap="round"/>
                        </svg>
                      </button>
                    ) : (
                      <button
                        className={`${styles.actionBtn} ${styles.activateBtn}`}
                        onClick={() => handleStatusChange(category, true)}
                        title="Activate category"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <polyline points="22 4 12 14.01 9 11.01" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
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

      {/* Status Change Confirmation Modal */}
      <Modal isOpen={showStatusModal} onClose={() => !updating && setShowStatusModal(false)}>
        <div className={styles.modalContent}>
          <h3 className={styles.modalTitle}>Confirm Status Change</h3>
          <p className={styles.modalText}>
            Are you sure you want to {newStatus ? 'activate' : 'deactivate'} the category "{selectedCategory?.name}"?
          </p>
          <div className={styles.modalActions}>
            <Button 
              variant="secondary" 
              onClick={() => setShowStatusModal(false)}
              disabled={updating}
            >
              Cancel
            </Button>
            <Button onClick={confirmStatusChange} disabled={updating}>
              {updating ? <LoadingSpinner size="small" /> : 'Confirm'}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default CategoryTable;
