import React, { useState, useEffect } from 'react';
import { isPersistenceInitialized } from '../../config/persistence';
import { getStorageEstimate } from '../../utils/offlineUtils';
import styles from './PersistenceStatus.module.css';

const PersistenceStatus = ({ showInProduction = false }) => {
  const [persistenceEnabled, setPersistenceEnabled] = useState(false);
  const [storageInfo, setStorageInfo] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);

  // Only show in development unless explicitly enabled for production
  const isDevelopment = process.env.NODE_ENV === 'development';
  if (!isDevelopment && !showInProduction) {
    return null;
  }

  useEffect(() => {
    // Check persistence status
    setPersistenceEnabled(isPersistenceInitialized());
    
    // Get storage information
    getStorageEstimate().then(setStorageInfo);
  }, []);

  const runPersistenceTest = async () => {
    if (window.testOfflinePersistence) {
      await window.testOfflinePersistence();
    } else {
      console.log('Persistence test not available. Import persistenceTest.js');
    }
  };

  return (
    <div className={styles.persistenceStatus}>
      <button 
        className={styles.statusButton}
        onClick={() => setIsExpanded(!isExpanded)}
        title="Click to expand persistence info"
      >
        <span className={`${styles.indicator} ${persistenceEnabled ? styles.enabled : styles.disabled}`}>
          {persistenceEnabled ? '🟢' : '🔴'}
        </span>
        <span className={styles.label}>
          Persistence: {persistenceEnabled ? 'ON' : 'OFF'}
        </span>
      </button>
      
      {isExpanded && (
        <div className={styles.details}>
          <div className={styles.detailItem}>
            <strong>IndexedDB:</strong> {persistenceEnabled ? 'Enabled' : 'Disabled'}
          </div>
          
          {storageInfo && (
            <div className={styles.detailItem}>
              <strong>Storage:</strong> {storageInfo.usagePercentage}% used
              <div className={styles.storageBar}>
                <div 
                  className={styles.storageUsed}
                  style={{ width: `${Math.min(storageInfo.usagePercentage, 100)}%` }}
                />
              </div>
            </div>
          )}
          
          <div className={styles.actions}>
            <button 
              className={styles.testButton}
              onClick={runPersistenceTest}
            >
              Test Offline Mode
            </button>
          </div>
          
          <div className={styles.info}>
            <small>Development mode - persistence status indicator</small>
          </div>
        </div>
      )}
    </div>
  );
};

export default PersistenceStatus;