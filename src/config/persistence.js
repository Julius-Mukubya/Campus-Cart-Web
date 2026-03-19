import { enableIndexedDbPersistence } from 'firebase/firestore';
import { db } from './firebase';

let persistenceInitialized = false;

/**
 * Initialize Firestore persistence
 * This should be called once when the app starts
 */
export const initializePersistence = async () => {
  if (persistenceInitialized) {
    console.log('Persistence already initialized');
    return true;
  }

  try {
    await enableIndexedDbPersistence(db, {
      forceOwnership: false // Allow multiple tabs (with some limitations)
    });
    
    console.log('✅ IndexedDB persistence enabled successfully');
    persistenceInitialized = true;
    return true;
  } catch (err) {
    if (err.code === 'failed-precondition') {
      console.warn('⚠️ Multiple tabs open, persistence can only be enabled in one tab at a time.');
      // You can still use the app, but offline persistence won't work in this tab
    } else if (err.code === 'unimplemented') {
      console.warn('⚠️ The current browser does not support all features required for persistence');
      // The app will still work, but without offline persistence
    } else {
      console.error('❌ Error enabling persistence:', err);
    }
    return false;
  }
};

/**
 * Check if persistence has been initialized
 */
export const isPersistenceInitialized = () => persistenceInitialized;