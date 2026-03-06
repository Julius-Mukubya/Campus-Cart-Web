import React from 'react';
import styles from './Logo.module.css';

const Logo = ({ size = 'medium', showText = true }) => {
  return (
    <div className={`${styles.logo} ${styles[size]}`}>
      <div className={styles.iconWrapper}>
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M3 3h18v18H3V3z"
            fill="#2563eb"
            opacity="0.2"
          />
          <path
            d="M7 8h10M7 12h10M7 16h6"
            stroke="#2563eb"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="9" stroke="#2563eb" strokeWidth="2" />
        </svg>
      </div>
      {showText && (
        <div className={styles.text}>
          <h1 className={styles.title}>Campus Cart</h1>
          <p className={styles.subtitle}>Admin Dashboard</p>
        </div>
      )}
    </div>
  );
};

export default Logo;
