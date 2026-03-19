import { enableNetwork, disableNetwork } from 'firebase/firestore';
import { db } from '../config/firebase';
import { isPersistenceInitialized } from '../config/persistence';

/**
 * Utility functions for handling offline functionality
 */

// Check if the app is currently online
export const isOnline = () => {
  return navigator.onLine;
};

// Listen for online/offline status changes
export const addNetworkStatusListener = (callback) => {
  const handleOnline = () => callback(true);
  const handleOffline = () => callback(false);
  
  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);
  
  // Return cleanup function
  return () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };
};

// Manually enable Firestore network (useful for testing)
export const enableFirestoreNetwork = async () => {
  try {
    await enableNetwork(db);
    console.log('Firestore network enabled');
    return true;
  } catch (error) {
    console.error('Error enabling Firestore network:', error);
    return false;
  }
};

// Manually disable Firestore network (useful for testing offline mode)
export const disableFirestoreNetwork = async () => {
  try {
    await disableNetwork(db);
    console.log('Firestore network disabled');
    return true;
  } catch (error) {
    console.error('Error disabling Firestore network:', error);
    return false;
  }
};

// Get a user-friendly message about the current connection status
export const getConnectionStatusMessage = (isOnline, hasOfflineData = false) => {
  const persistenceEnabled = isPersistenceInitialized();
  
  if (isOnline) {
    return persistenceEnabled ? 'Connected - Data synced' : 'Connected - No offline cache';
  } else if (hasOfflineData || persistenceEnabled) {
    return 'Offline - Using cached data';
  } else {
    return 'Offline - No cached data available';
  }
};

// Check if IndexedDB is supported
export const isIndexedDBSupported = () => {
  return 'indexedDB' in window;
};

// Estimate storage usage (if supported)
export const getStorageEstimate = async () => {
  if ('storage' in navigator && 'estimate' in navigator.storage) {
    try {
      const estimate = await navigator.storage.estimate();
      return {
        quota: estimate.quota,
        usage: estimate.usage,
        usagePercentage: ((estimate.usage / estimate.quota) * 100).toFixed(2)
      };
    } catch (error) {
      console.error('Error getting storage estimate:', error);
      return null;
    }
  }
  return null;
};