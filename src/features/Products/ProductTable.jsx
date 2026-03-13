import { useState } from 'react';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../config/firebase';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import styles from './ProductTable.module.css';

const ProductTable = ({ products, categories, onEdit, onRefresh, canEdit }) => {
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [updating, setUpdating] = useState(false);

  const getCategoryName = (categoryId) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category ? category.name : 'N/A';
  };

  const handleStatusChange = (product, status) => {
    setSelectedProduct(product);
    setNewStatus(status);
    setShowStatusModal(true);
  };

  const confirmStatusChange = async () => {
    if (!selectedProduct) return;

    setUpdating(true);
    try {
      await updateDoc(doc(db, 'products', selectedProduct.id), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
      setShowStatusModal(false);
      onRefresh();
    } catch (error) {
      console.error('Error updating product status:', error);
    } finally {
      setUpdating(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { color: '#4caf50', text: 'Active' },
      out_of_stock: { color: '#ff9800', text: 'Out of Stock' },
      discontinued: { color: '#9e9e9e', text: 'Discontinued' },
    };
    const config = statusConfig[status] || statusConfig.active;
    return (
      <span className={styles.statusBadge} style={{ backgroundColor: config.color }}>
        {config.text}
      </span>
    );
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-UG', {
      style: 'currency',
      currency: 'UGX',
      minimumFractionDigits: 0,
    }).format(price);
  };

  if (products.length === 0) {
    return (
      <div className={styles.emptyState}>
        <p>No products found</p>
        {canEdit && <p>Click "Add Product" to create your first product</p>}
      </div>
    );
  }

  return (
    <>
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Sales</th>
              {canEdit && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {products.map(product => (
              <tr key={product.id}>
                <td>
                  <div className={styles.productCell}>
                    {product.images && product.images[0] ? (
                      <img 
                        src={product.images[0]} 
                        alt={product.name}
                        className={styles.productImage}
                      />
                    ) : (
                      <div className={styles.noImage}>No Image</div>
                    )}
                    <div className={styles.productInfo}>
                      <div className={styles.productName}>{product.name}</div>
                      {product.sku && (
                        <div className={styles.productSku}>SKU: {product.sku}</div>
                      )}
                    </div>
                  </div>
                </td>
                <td>{getCategoryName(product.category)}</td>
                <td>
                  <div className={styles.priceCell}>
                    <div className={styles.price}>{formatPrice(product.price)}</div>
                    {product.compareAtPrice && product.compareAtPrice > product.price && (
                      <div className={styles.comparePrice}>{formatPrice(product.compareAtPrice)}</div>
                    )}
                  </div>
                </td>
                <td>
                  <span className={product.stock === 0 ? styles.outOfStock : ''}>
                    {product.stock}
                  </span>
                </td>
                <td>{getStatusBadge(product.status)}</td>
                <td>{product.totalSales || 0}</td>
                {canEdit && (
                  <td>
                    <div className={styles.actions}>
                      <Button 
                        variant="secondary" 
                        onClick={() => onEdit(product)}
                      >
                        Edit
                      </Button>
                      {product.status === 'active' && (
                        <Button 
                          variant="secondary" 
                          onClick={() => handleStatusChange(product, 'discontinued')}
                        >
                          Discontinue
                        </Button>
                      )}
                      {product.status === 'discontinued' && (
                        <Button 
                          variant="secondary" 
                          onClick={() => handleStatusChange(product, 'active')}
                        >
                          Activate
                        </Button>
                      )}
                    </div>
                  </td>
                )}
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
            Are you sure you want to change the status of "{selectedProduct?.name}" to{' '}
            <strong>{newStatus === 'active' ? 'Active' : 'Discontinued'}</strong>?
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

export default ProductTable;
