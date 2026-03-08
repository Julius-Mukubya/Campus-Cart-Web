import React from 'react';
import styles from './AuthLayout.module.css';

const AuthLayout = ({ children, title, subtitle }) => {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.leftSection}>
          <div className={styles.logoWrapper}>
            <img 
              src="/assets/app_icon.svg" 
              alt="Campus Cart" 
              className={styles.logo}
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </div>
          <div className={styles.titleWrapper}>
            <h1 className={styles.title}>CAMPUS CART</h1>
            <p className={styles.subtitle}>ADMIN DASHBOARD</p>
          </div>
        </div>
        
        <div className={styles.rightSection}>
          <div className={styles.card}>
            {title && (
              <div className={styles.cardHeader}>
                <h2 className={styles.cardTitle}>{title}</h2>
                {subtitle && <p className={styles.cardSubtitle}>{subtitle}</p>}
              </div>
            )}
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
