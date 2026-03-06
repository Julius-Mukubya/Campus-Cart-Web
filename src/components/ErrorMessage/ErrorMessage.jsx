import React from 'react';
import styles from './ErrorMessage.module.css';

const ErrorMessage = ({ message, onDismiss, severity = 'error' }) => {
  if (!message) return null;

  return (
    <div className={`${styles.alert} ${styles[severity]}`}>
      <div className={styles.content}>
        <span className={styles.icon}>
          {severity === 'error' && '⚠️'}
          {severity === 'warning' && '⚡'}
          {severity === 'info' && 'ℹ️'}
          {severity === 'success' && '✓'}
        </span>
        <span className={styles.message}>{message}</span>
      </div>
      {onDismiss && (
        <button onClick={onDismiss} className={styles.dismissButton}>
          ×
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
