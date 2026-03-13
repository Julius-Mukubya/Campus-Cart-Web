import { useState } from 'react';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../config/firebase';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import styles from './CategoryTable.module.css';

const CategoryTable = ({ categories, onEdit, onRefresh }) => {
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
                <td>{category.order}</td>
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
                    <Button 
                      variant="secondary" 
                      onClick={() => onEdit(category)}
                    >
                      Edit
                    </Button>
                    {category.isActive ? (
                      <Button 
                        variant="secondary" 
                        onClick={() => handleStatusChange(category, false)}
                      >
                        Deactivate
                      </Button>
                    ) : (
                      <Button 
                        variant="secondary" 
                        onClick={() => handleStatusChange(category, true)}
                      >
                        Activate
                      </Button>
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
