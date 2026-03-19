import { useState, useEffect } from 'react';
import { addNetworkStatusListener, isOnline, getConnectionStatusMessage } from '../utils/offlineUtils';

/**
 * Custom hook to track network status and provide offline functionality
 */
export const useNetworkStatus = () => {
  const [isOnlineStatus, setIsOnlineStatus] = useState(isOnline());
  const [connectionMessage, setConnectionMessage] = useState('');

  useEffect(() => {
    // Set initial status
    setIsOnlineStatus(isOnline());
    setConnectionMessage(getConnectionStatusMessage(isOnline()));

    // Listen for network status changes
    const cleanup = addNetworkStatusListener((online) => {
      setIsOnlineStatus(online);
      setConnectionMessage(getConnectionStatusMessage(online));
      
      // Optional: Show toast notifications
      if (online) {
        console.log('🟢 Back online - Data will sync');
      } else {
        console.log('🔴 Gone offline - Using cached data');
      }
    });

    return cleanup;
  }, []);

  return {
    isOnline: isOnlineStatus,
    isOffline: !isOnlineStatus,
    connectionMessage
  };
};