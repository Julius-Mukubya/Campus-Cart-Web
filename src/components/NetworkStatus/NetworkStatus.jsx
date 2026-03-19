import React from 'react';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import styles from './NetworkStatus.module.css';

const NetworkStatus = ({ showWhenOnline = false }) => {
  const { isOnline, connectionMessage } = useNetworkStatus();

  // Only show when offline, unless showWhenOnline is true
  if (isOnline && !showWhenOnline) {
    return null;
  }

  return (
    <div className={`${styles.networkStatus} ${isOnline ? styles.online : styles.offline}`}>
      <div className={styles.indicator}>
        {isOnline ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <polyline points="22 4 12 14.01 9 11.01" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <line x1="12" y1="9" x2="12" y2="13" strokeWidth="2" strokeLinecap="round"/>
            <line x1="12" y1="17" x2="12.01" y2="17" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        )}
      </div>
      <span className={styles.message}>{connectionMessage}</span>
    </div>
  );
};

export default NetworkStatus;