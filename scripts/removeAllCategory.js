import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, deleteDoc, doc, query, where } from 'firebase/firestore';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB0FYGr9URrU2GuZboBCY1gGyOXbJLt6RQ",
  authDomain: "campus-cart-68fb5.firebaseapp.com",
  projectId: "campus-cart-68fb5",
  storageBucket: "campus-cart-68fb5.firebasestorage.app",
  messagingSenderId: "909954943991",
  appId: "1:909954943991:web:a9a5633ef466ff05d23cf2",
  measurementId: "G-007Z2W2DBM"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function removeAllCategory() {
  console.log('🗑️ Removing "All" category...');
  
  try {
    // Find the "All" category
    const allCategoryQuery = query(collection(db, 'categories'), where('name', '==', 'All'));
    const querySnapshot = await getDocs(allCategoryQuery);
    
    if (querySnapshot.empty) {
      console.log('ℹ️ No "All" category found');
      return;
    }
    
    // Delete all "All" categories (in case there are multiple)
    let deletedCount = 0;
    for (const docSnapshot of querySnapshot.docs) {
      await deleteDoc(doc(db, 'categories', docSnapshot.id));
      console.log(`✅ Deleted "All" category with ID: ${docSnapshot.id}`);
      deletedCount++;
    }
    
    console.log(`🎉 Successfully removed ${deletedCount} "All" category(ies)`);
    
    // Show final category list
    console.log(`\n📋 Final Categories:`);
    const finalSnapshot = await getDocs(collection(db, 'categories'));
    
    finalSnapshot.forEach((doc, index) => {
      const data = doc.data();
      console.log(`${index + 1}. ${data.icon || '📁'} ${data.name} - ${data.description}`);
    });
    
  } catch (error) {
    console.error('❌ Error removing "All" category:', error);
  }
}

// Run the script
removeAllCategory();