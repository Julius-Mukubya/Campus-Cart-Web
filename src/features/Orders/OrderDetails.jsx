import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import useAuth from '../../hooks/useAuth';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import Button from '../../components/Button';
import styles from './OrderDetails.module.css';

const OrderDetails = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      const orderDoc = await getDoc(doc(db, 'orders', orderId));
      if (orderDoc.exists()) {
        setOrder({ id: orderDoc.id, ...orderDoc.data() });
      } else {
        console.error('Order not found');
      }
    } catch (error) {
      console.error('Error fetching order:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    if (!order) return;
    
    setUpdating(true);
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        status: newStatus,
        updatedAt: new Date()
      });
      
      setOrder(prev => ({ ...prev, status: newStatus }));
    } catch (error) {
      console.error('Error updating order status:', error);
    } finally {
      setUpdating(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#f59e0b',
      confirmed: '#3b82f6',
      preparing: '#8b5cf6',
      ready: '#10b981',
      delivered: '#059669',
      cancelled: '#ef4444'
    };
    return colors[status] || '#6b7280';
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    const d = date.toDate ? date.toDate() : new Date(date);
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString();
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-UG', {
      style: 'currency',
      currency: 'UGX',
      minimumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className={styles.loading}>
          <LoadingSpinner />
        </div>
      </DashboardLayout>
    );
  }

  if (!order) {
    return (
      <DashboardLayout>
        <div className={styles.notFound}>
          <h2>Order Not Found</h2>
          <Button onClick={() => navigate('/orders')}>Back to Orders</Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <Button 
            variant="secondary" 
            onClick={() => navigate('/orders')}
            className={styles.backButton}
          >
            ← Back to Orders
          </Button>
          <h1>Order Details</h1>
        </div>

        <div className={styles.content}>
          <div className={styles.orderInfo}>
            <div className={styles.section}>
              <h3>Order Information</h3>
              <div className={styles.infoGrid}>
                <div className={styles.infoItem}>
                  <label>Order ID:</label>
                  <span>{order.id}</span>
                </div>
                <div className={styles.infoItem}>
                  <label>Status:</label>
                  <span 
                    className={styles.status}
                    style={{ backgroundColor: getStatusColor(order.status) }}
                  >
                    {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
                  </span>
                </div>
                <div className={styles.infoItem}>
                  <label>Order Date:</label>
                  <span>{formatDate(order.createdAt)}</span>
                </div>
                <div className={styles.infoItem}>
                  <label>Total Amount:</label>
                  <span className={styles.amount}>{formatCurrency(order.total)}</span>
                </div>
              </div>
            </div>

            <div className={styles.section}>
              <h3>Customer Information</h3>
              <div className={styles.infoGrid}>
                <div className={styles.infoItem}>
                  <label>Name:</label>
                  <span>{order.customerName}</span>
                </div>
                <div className={styles.infoItem}>
                  <label>Email:</label>
                  <span>{order.customerEmail}</span>
                </div>
                <div className={styles.infoItem}>
                  <label>Phone:</label>
                  <span>{order.customerPhone || 'N/A'}</span>
                </div>
                <div className={styles.infoItem}>
                  <label>Delivery Address:</label>
                  <span>{order.deliveryAddress}</span>
                </div>
              </div>
            </div>

            <div className={styles.section}>
              <h3>Order Items</h3>
              <div className={styles.itemsTable}>
                <div className={styles.tableHeader}>
                  <span>Product</span>
                  <span>Quantity</span>
                  <span>Unit Price</span>
                  <span>Total</span>
                </div>
                {order.items?.map((item, index) => (
                  <div key={index} className={styles.tableRow}>
                    <span>{item.name}</span>
                    <span>{item.quantity}</span>
                    <span>{formatCurrency(item.price)}</span>
                    <span>{formatCurrency(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>

            {order.notes && (
              <div className={styles.section}>
                <h3>Order Notes</h3>
                <p className={styles.notes}>{order.notes}</p>
              </div>
            )}

            {user?.role === 'seller' && order.vendorId === user.uid && (
              <div className={styles.section}>
                <h3>Vendor Actions</h3>
                <div className={styles.actions}>
                  {order.status === 'pending' && (
                    <>
                      <Button 
                        onClick={() => handleStatusUpdate('confirmed')}
                        disabled={updating}
                      >
                        Confirm Order
                      </Button>
                      <Button 
                        variant="danger"
                        onClick={() => handleStatusUpdate('cancelled')}
                        disabled={updating}
                      >
                        Cancel Order
                      </Button>
                    </>
                  )}
                  {order.status === 'confirmed' && (
                    <Button 
                      onClick={() => handleStatusUpdate('preparing')}
                      disabled={updating}
                    >
                      Start Preparing
                    </Button>
                  )}
                  {order.status === 'preparing' && (
                    <Button 
                      onClick={() => handleStatusUpdate('ready')}
                      disabled={updating}
                    >
                      Mark as Ready
                    </Button>
                  )}
                  {order.status === 'ready' && (
                    <Button 
                      onClick={() => handleStatusUpdate('delivered')}
                      disabled={updating}
                    >
                      Mark as Delivered
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default OrderDetails;