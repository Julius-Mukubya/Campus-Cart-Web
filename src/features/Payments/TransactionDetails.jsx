import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import Button from '../../components/Button';
import styles from './TransactionDetails.module.css';

const TransactionDetails = () => {
  const { transactionId } = useParams();
  const navigate = useNavigate();
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransaction();
  }, [transactionId]);

  const fetchTransaction = async () => {
    try {
      // First try to find the transaction in orders collection
      const orderDoc = await getDoc(doc(db, 'orders', transactionId));
      if (orderDoc.exists()) {
        const orderData = orderDoc.data();
        setTransaction({
          id: orderDoc.id,
          type: 'order',
          ...orderData,
          // Map order fields to transaction fields for consistency
          amount: orderData.total,
          status: orderData.paymentStatus || 'completed',
          method: orderData.paymentMethod || 'mobile_money',
          date: orderData.createdAt
        });
      } else {
        console.error('Transaction not found');
      }
    } catch (error) {
      console.error('Error fetching transaction:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      completed: '#059669',
      pending: '#f59e0b',
      failed: '#ef4444',
      refunded: '#6b7280'
    };
    return colors[status] || '#6b7280';
  };

  const getMethodIcon = (method) => {
    const icons = {
      mobile_money: '📱',
      card: '💳',
      cash: '💵',
      bank_transfer: '🏦'
    };
    return icons[method] || '💳';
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

  if (!transaction) {
    return (
      <DashboardLayout>
        <div className={styles.notFound}>
          <h2>Transaction Not Found</h2>
          <Button onClick={() => navigate('/payments')}>Back to Payments</Button>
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
            onClick={() => navigate('/payments')}
            className={styles.backButton}
          >
            ← Back to Payments
          </Button>
          <h1>Transaction Details</h1>
        </div>

        <div className={styles.content}>
          <div className={styles.transactionInfo}>
            <div className={styles.section}>
              <h3>Transaction Information</h3>
              <div className={styles.infoGrid}>
                <div className={styles.infoItem}>
                  <label>Transaction ID:</label>
                  <span>{transaction.id}</span>
                </div>
                <div className={styles.infoItem}>
                  <label>Status:</label>
                  <span 
                    className={styles.status}
                    style={{ backgroundColor: getStatusColor(transaction.status) }}
                  >
                    {transaction.status?.charAt(0).toUpperCase() + transaction.status?.slice(1)}
                  </span>
                </div>
                <div className={styles.infoItem}>
                  <label>Amount:</label>
                  <span className={styles.amount}>{formatCurrency(transaction.amount)}</span>
                </div>
                <div className={styles.infoItem}>
                  <label>Payment Method:</label>
                  <span className={styles.method}>
                    {getMethodIcon(transaction.method)} {transaction.method?.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
                <div className={styles.infoItem}>
                  <label>Transaction Date:</label>
                  <span>{formatDate(transaction.date)}</span>
                </div>
                <div className={styles.infoItem}>
                  <label>Type:</label>
                  <span className={styles.type}>Order Payment</span>
                </div>
              </div>
            </div>

            <div className={styles.section}>
              <h3>Customer Information</h3>
              <div className={styles.infoGrid}>
                <div className={styles.infoItem}>
                  <label>Customer Name:</label>
                  <span>{transaction.customerName}</span>
                </div>
                <div className={styles.infoItem}>
                  <label>Customer Email:</label>
                  <span>{transaction.customerEmail}</span>
                </div>
                <div className={styles.infoItem}>
                  <label>Customer Phone:</label>
                  <span>{transaction.customerPhone || 'N/A'}</span>
                </div>
                <div className={styles.infoItem}>
                  <label>Customer ID:</label>
                  <span>{transaction.customerId}</span>
                </div>
              </div>
            </div>

            {transaction.items && (
              <div className={styles.section}>
                <h3>Order Items</h3>
                <div className={styles.itemsTable}>
                  <div className={styles.tableHeader}>
                    <span>Product</span>
                    <span>Quantity</span>
                    <span>Unit Price</span>
                    <span>Total</span>
                  </div>
                  {transaction.items.map((item, index) => (
                    <div key={index} className={styles.tableRow}>
                      <span>{item.name}</span>
                      <span>{item.quantity}</span>
                      <span>{formatCurrency(item.price)}</span>
                      <span>{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className={styles.section}>
              <h3>Payment Summary</h3>
              <div className={styles.summaryCard}>
                <div className={styles.summaryRow}>
                  <span>Subtotal:</span>
                  <span>{formatCurrency(transaction.amount)}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Delivery Fee:</span>
                  <span>{formatCurrency(0)}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Tax:</span>
                  <span>{formatCurrency(0)}</span>
                </div>
                <div className={`${styles.summaryRow} ${styles.total}`}>
                  <span>Total Amount:</span>
                  <span>{formatCurrency(transaction.amount)}</span>
                </div>
              </div>
            </div>

            {transaction.deliveryAddress && (
              <div className={styles.section}>
                <h3>Delivery Information</h3>
                <div className={styles.infoGrid}>
                  <div className={styles.infoItem}>
                    <label>Delivery Address:</label>
                    <span>{transaction.deliveryAddress}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <label>Delivery Status:</label>
                    <span 
                      className={styles.status}
                      style={{ backgroundColor: getStatusColor(transaction.status) }}
                    >
                      {transaction.status?.charAt(0).toUpperCase() + transaction.status?.slice(1)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {transaction.notes && (
              <div className={styles.section}>
                <h3>Transaction Notes</h3>
                <p className={styles.notes}>{transaction.notes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default TransactionDetails;