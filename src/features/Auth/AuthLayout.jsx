import React from 'react';
import styles from './AuthLayout.module.css';

const AuthLayout = ({ children }) => {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.logoWrapper}>
          <img 
            src="/assets/app_icon.svg" 
            alt="Campus Cart" 
            className={styles.logo}
            onError={(e) => {
              // Fallback if image doesn't load
              e.target.style.display = 'none';
            }}
          />
        </div>
        
        <div className={styles.titleWrapper}>
          <h1 className={styles.title}>CAMPUS CART</h1>
          <p className={styles.subtitle}>ADMIN DASHBOARD</p>
        </div>
        
        <div className={styles.card}>
          {children}
        </div>
        
        <footer className={styles.footer}>
          <p>&copy; 2024 Campus Cart. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
};

export default AuthLayout;
