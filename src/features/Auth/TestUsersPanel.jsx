import React, { useState } from 'react';
import styles from './TestUsersPanel.module.css';

const testUsers = [
  { email: 'admin@campuscart.com', password: 'admin123', role: 'Admin' },
  { email: 'coordinator@campuscart.com', password: 'coord123', role: 'Order Coordinator' },
  { email: 'support@campuscart.com', password: 'support123', role: 'Customer Support' },
  { email: 'delivery@campuscart.com', password: 'delivery123', role: 'Delivery Personnel' },
  { email: 'seller@campuscart.com', password: 'seller123', role: 'Seller' },
  { email: 'customer@campuscart.com', password: 'customer123', role: 'Customer' },
];

const TestUsersPanel = ({ onSelectUser }) => {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className={styles.panel}>
      <button 
        className={styles.header}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <span className={styles.title}>🧪 Test Users</span>
        <span className={styles.toggle}>{isExpanded ? '▼' : '▶'}</span>
      </button>
      
      {isExpanded && (
        <div className={styles.content}>
          <p className={styles.description}>
            Click any user to auto-fill login credentials
          </p>
          <div className={styles.userList}>
            {testUsers.map((user, index) => (
              <button
                key={index}
                className={styles.userCard}
                onClick={() => onSelectUser(user)}
              >
                <div className={styles.userInfo}>
                  <span className={styles.role}>{user.role}</span>
                  <span className={styles.email}>{user.email}</span>
                </div>
                <span className={styles.arrow}>→</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TestUsersPanel;
