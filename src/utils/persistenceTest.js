import { collection, addDoc, getDocs, query, limit } from 'firebase/firestore';
import { db } from '../config/firebase';
import { disableFirestoreNetwork, enableFirestoreNetwork } from './offlineUtils';

/**
 * Test offline persistence functionality
 * This is a utility for testing - not for production use
 */
export const testOfflinePersistence = async () => {
  console.log('🧪 Testing offline persistence...');
  
  try {
    // Step 1: Ensure we're online and fetch some data
    console.log('1. Fetching data while online...');
    await enableFirestoreNetwork();
    
    const ordersQuery = query(collection(db, 'orders'), limit(1));
    const onlineSnapshot = await getDocs(ordersQuery);
    console.log(`✅ Fetched ${onlineSnapshot.size} orders while online`);
    
    // Step 2: Go offline
    console.log('2. Going offline...');
    await disableFirestoreNetwork();
    
    // Step 3: Try to fetch the same data offline
    console.log('3. Fetching data while offline...');
    const offlineSnapshot = await getDocs(ordersQuery);
    console.log(`✅ Fetched ${offlineSnapshot.size} orders while offline`);
    
    if (offlineSnapshot.size > 0) {
      console.log('🎉 Offline persistence is working! Data was served from cache.');
    } else {
      console.log('⚠️ No cached data found. This might be expected if no data was previously loaded.');
    }
    
    // Step 4: Go back online
    console.log('4. Going back online...');
    await enableFirestoreNetwork();
    console.log('✅ Back online');
    
    return true;
  } catch (error) {
    console.error('❌ Persistence test failed:', error);
    // Make sure we're back online even if test fails
    try {
      await enableFirestoreNetwork();
    } catch (e) {
      console.error('Failed to re-enable network:', e);
    }
    return false;
  }
};

/**
 * Simple test to check if data persists across page reloads
 */
export const testDataPersistence = async () => {
  console.log('🧪 Testing data persistence across reloads...');
  
  try {
    const testCollection = collection(db, 'persistence-test');
    const testData = {
      message: 'This is a persistence test',
      timestamp: new Date(),
      testId: Math.random().toString(36).substr(2, 9)
    };
    
    // Add test document
    const docRef = await addDoc(testCollection, testData);
    console.log('✅ Test document added:', docRef.id);
    
    // Immediately try to read it back
    const snapshot = await getDocs(query(testCollection, limit(5)));
    console.log(`✅ Found ${snapshot.size} test documents`);
    
    console.log('💡 Now refresh the page and check if the data is still available offline');
    return true;
  } catch (error) {
    console.error('❌ Data persistence test failed:', error);
    return false;
  }
};

// Make functions available globally for testing in browser console
if (typeof window !== 'undefined') {
  window.testOfflinePersistence = testOfflinePersistence;
  window.testDataPersistence = testDataPersistence;
}