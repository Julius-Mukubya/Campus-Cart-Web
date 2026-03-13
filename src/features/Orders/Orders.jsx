import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, where } from 'firebase/firestore';
import { db } from '../../config/firebase';
import useAuth from '../../hooks/useAuth';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import styles from './Orders.module.css';

const Orders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  // Status options based on user role
  const getStatusOptions = () => {
    const baseStatuses = ['all', 'pending', 'vendor_approved', 'assigned_for_pickup', 'picked_up', 'at_hq', 'packaged', 'assigned_for_delivery', 'out_for_delivery', 'delivered', 'cancelled'];
    
    if (user?.role === 'seller') {
      return ['all', 'pending', 'vendor_approved', 'vendor_rejected', 'assigned_for_pickup', 'picked_up'];
    }
    
    return baseStatuses;
  };

  useEffect(() => {
    let q;
    
    // Build query based on user role
    if (user?.role === 'seller' && user?.storeId) {
      // Sellers see only their store's orders
      q = query(
        collection(db, 'orders'),
        where('items', 'array-contains', { storeId: user.storeId }),
        orderBy('createdAt', 'desc')
      );
    } else if (user?.role === 'customer') {
      // Customers see only their orders
      q = query(
        collection(db, 'orders'),
        where('customerId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
    } else if (user?.role === 'staff' && user?.staffType === 'delivery') {
      // Delivery personnel see assigned orders
      q = query(
        collection(db, 'orders'),
        where('finalDeliveryStaffId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
    } else {
      // Admin and coordinators see all orders
      q = query(
        collection(db, 'orders'),
        orderBy('createdAt', 'desc')
      );
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
      }));
      setOrders(ordersData);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching orders:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const filteredOrders = orders.filter(order => {
    const matchesStatus = selectedStatus === 'all' || order.status === selectedStatus;
    const matchesSearch = 
      order.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerEmail?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesStatus && matchesSearch;
  });

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, {
        status: newStatus,
        updatedAt: new Date(),
        statusHistory: [
          ...(orders.find(o => o.id === orderId)?.statusHistory || []),
          {
            status: newStatus,
            timestamp: new Date(),
            note: `Status updated to ${newStatus}`,
            updatedBy: user.uid
          }
        ]
      });
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Failed to update order status');
    }
  };

  const handleVendorApproval = async (orderId, approved) => {
    try {
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, {
        vendorApprovalStatus: approved ? 'approved' : 'rejected',
        status: approved ? 'vendor_approved' : 'vendor_rejected',
        vendorApprovedAt: approved ? new Date() : null,
        vendorApprovedBy: user.uid,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error('Error updating vendor approval:', error);
      alert('Failed to update vendor approval');
    }
  };

  const getStatusBadgeClass = (status) => {
    const statusMap = {
      pending: styles.statusPending,
      vendor_approved: styles.statusApproved,
      vendor_rejected: styles.statusRejected,
      assigned_for_pickup: styles.statusAssigned,
      picked_up: styles.statusPickedUp,
      at_hq: styles.statusAtHq,
      packaged: styles.statusPackaged,
      assigned_for_delivery: styles.statusAssigned,
      out_for_delivery: styles.statusOutForDelivery,
      delivered: styles.statusDelivered,
      cancelled: styles.statusCancelled,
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

  const handleViewOrder = (order) => {
    setSelectedOrder(order);
    setShowDetailsModal(true);
  };

  const handleCloseModal = () => {
    setShowDetailsModal(false);
    setSelectedOrder(null);
  };

  if (loading) {
    return (
      <DashboardLayout pageTitle="">
        <div className={styles.container}>
          <div className={styles.loadingContainer}>
            <LoadingSpinner />
            <p>Loading orders...</p>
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
            <h1 className={styles.title}>Orders Management</h1>
            <p className={styles.subtitle}>
              {user?.role === 'seller' ? 'Manage your store orders' : 
               user?.role === 'customer' ? 'Track your orders' :
               'View and manage all platform orders'}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className={styles.filters}>
          <input
            type="text"
            placeholder="Search by order number, customer name, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
          
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className={styles.filterSelect}
          >
            <option value="all">All Status</option>
            {getStatusOptions().filter(s => s !== 'all').map(status => (
              <option key={status} value={status}>
                {status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </option>
            ))}
          </select>
        </div>

        {/* Orders Table */}
        {filteredOrders.length === 0 ? (
          <div className={styles.emptyState}>
            <p>No orders found</p>
          </div>
        ) : (
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Order Number</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map(order => (
                  <tr key={order.id}>
                    <td>
                      <span className={styles.orderNumber}>{order.orderNumber}</span>
                    </td>
                    <td>
                      <div className={styles.customerCell}>
                        <div className={styles.avatarPlaceholder}>
                          {order.customerName?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className={styles.customerName}>{order.customerName}</div>
                          <div className={styles.customerEmail}>{order.customerEmail}</div>
                        </div>
                      </div>
                    </td>
                    <td>{order.items?.length || 0} item(s)</td>
                    <td className={styles.totalAmount}>{formatCurrency(order.total)}</td>
                    <td>
                      <span className={`${styles.paymentBadge} ${order.paymentStatus === 'paid' ? styles.paymentPaid : styles.paymentPending}`}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td>
                      <span className={`${styles.statusBadge} ${getStatusBadgeClass(order.status)}`}>
                        {order.status?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>
                      <div className={styles.actions}>
                        {user?.role === 'seller' && order.status === 'pending' && (
                          <>
                            <button
                              className={`${styles.actionBtn} ${styles.approveBtn}`}
                              onClick={() => handleVendorApproval(order.id, true)}
                              title="Approve order"
                            >
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <polyline points="22 4 12 14.01 9 11.01" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            </button>
                            <button
                              className={`${styles.actionBtn} ${styles.rejectBtn}`}
                              onClick={() => handleVendorApproval(order.id, false)}
                              title="Reject order"
                            >
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <circle cx="12" cy="12" r="10" strokeWidth="2"/>
                                <line x1="15" y1="9" x2="9" y2="15" strokeWidth="2" strokeLinecap="round"/>
                                <line x1="9" y1="9" x2="15" y2="15" strokeWidth="2" strokeLinecap="round"/>
                              </svg>
                            </button>
                          </>
                        )}
                        <button
                          className={styles.actionBtn}
                          onClick={() => handleViewOrder(order)}
                          title="View details"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            <circle cx="12" cy="12" r="3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Order Details Modal */}
        <Modal isOpen={showDetailsModal} onClose={handleCloseModal} showCloseButton>
          {selectedOrder && (
            <div className={styles.modalBody}>
              <h2 className={styles.modalTitle}>Order Details</h2>
              
              <div className={styles.section}>
                <h3>Order Information</h3>
                <div className={styles.infoGrid}>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Order Number:</span>
                    <span className={styles.infoValue}>{selectedOrder.orderNumber}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Status:</span>
                    <span className={`${styles.statusBadge} ${getStatusBadgeClass(selectedOrder.status)}`}>
                      {selectedOrder.status}
                    </span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Created:</span>
                    <span className={styles.infoValue}>{formatDate(selectedOrder.createdAt)}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Payment Status:</span>
                    <span className={`${styles.paymentBadge} ${selectedOrder.paymentStatus === 'paid' ? styles.paymentPaid : styles.paymentPending}`}>
                      {selectedOrder.paymentStatus}
                    </span>
                  </div>
                </div>
              </div>

              <div className={styles.section}>
                <h3>Customer Information</h3>
                <div className={styles.infoGrid}>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Name:</span>
                    <span className={styles.infoValue}>{selectedOrder.customerName}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Email:</span>
                    <span className={styles.infoValue}>{selectedOrder.customerEmail}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Phone:</span>
                    <span className={styles.infoValue}>{selectedOrder.customerPhone}</span>
                  </div>
                </div>
              </div>

              <div className={styles.section}>
                <h3>Shipping Address</h3>
                <div className={styles.addressBox}>
                  <p>{selectedOrder.shippingAddress?.fullName}</p>
                  <p>{selectedOrder.shippingAddress?.addressLine1}</p>
                  {selectedOrder.shippingAddress?.addressLine2 && <p>{selectedOrder.shippingAddress.addressLine2}</p>}
                  <p>{selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state}</p>
                  <p>{selectedOrder.shippingAddress?.phone}</p>
                </div>
              </div>

              <div className={styles.section}>
                <h3>Order Items</h3>
                {selectedOrder.items?.map((item, index) => (
                  <div key={index} className={styles.orderItem}>
                    <div className={styles.itemInfo}>
                      <strong>{item.productName}</strong>
                      <p>Quantity: {item.quantity} × {formatCurrency(item.price)}</p>
                    </div>
                    <div className={styles.itemTotal}>
                      {formatCurrency(item.subtotal)}
                    </div>
                  </div>
                ))}
              </div>

              <div className={styles.section}>
                <h3>Order Summary</h3>
                <div className={styles.summaryBox}>
                  <div className={styles.summaryRow}>
                    <span>Subtotal:</span>
                    <span>{formatCurrency(selectedOrder.subtotal)}</span>
                  </div>
                  <div className={styles.summaryRow}>
                    <span>Shipping Fee:</span>
                    <span>{formatCurrency(selectedOrder.shippingFee)}</span>
                  </div>
                  {selectedOrder.discount > 0 && (
                    <div className={styles.summaryRow}>
                      <span>Discount:</span>
                      <span>-{formatCurrency(selectedOrder.discount)}</span>
                    </div>
                  )}
                  <div className={`${styles.summaryRow} ${styles.totalRow}`}>
                    <span><strong>Total:</strong></span>
                    <span><strong>{formatCurrency(selectedOrder.total)}</strong></span>
                  </div>
                </div>
              </div>

              {selectedOrder.notes && (
                <div className={styles.section}>
                  <h3>Customer Notes</h3>
                  <div className={styles.notesBox}>
                    <p>{selectedOrder.notes}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </Modal>
      </div>
    </DashboardLayout>
  );
};

export default Orders;
