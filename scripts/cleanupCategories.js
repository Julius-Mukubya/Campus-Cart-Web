import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, deleteDoc, doc, query, orderBy } from 'firebase/firestore';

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

async function cleanupDuplicateCategories() {
  console.log('🧹 Starting to cleanup duplicate categories...');
  
  try {
    // Get all categories
    const categoriesQuery = query(collection(db, 'categories'), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(categoriesQuery);
    
    const categories = [];
    querySnapshot.forEach((doc) => {
      categories.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    console.log(`📊 Found ${categories.length} total categories`);
    
    // Group categories by name
    const categoryGroups = {};
    categories.forEach(category => {
      const name = category.name;
      if (!categoryGroups[name]) {
        categoryGroups[name] = [];
      }
      categoryGroups[name].push(category);
    });
    
    // Find duplicates and keep the most recent one (with image if available)
    let deletedCount = 0;
    
    for (const [categoryName, categoryList] of Object.entries(categoryGroups)) {
      if (categoryList.length > 1) {
        console.log(`\n🔍 Found ${categoryList.length} duplicates for "${categoryName}"`);
        
        // Sort by creation date (newest first) and prioritize ones with images
        categoryList.sort((a, b) => {
          // First priority: has image
          if (a.image && !b.image) return -1;
          if (!a.image && b.image) return 1;
          
          // Second priority: creation date (newer first)
          const aTime = a.createdAt?.toDate?.() || new Date(0);
          const bTime = b.createdAt?.toDate?.() || new Date(0);
          return bTime - aTime;
        });
        
        // Keep the first one (best candidate), delete the rest
        const keepCategory = categoryList[0];
        const deleteCategories = categoryList.slice(1);
        
        console.log(`✅ Keeping: ${keepCategory.id} (${keepCategory.image ? 'with image' : 'no image'})`);
        
        for (const categoryToDelete of deleteCategories) {
          try {
            await deleteDoc(doc(db, 'categories', categoryToDelete.id));
            console.log(`🗑️ Deleted: ${categoryToDelete.id} (${categoryToDelete.image ? 'with image' : 'no image'})`);
            deletedCount++;
          } catch (error) {
            console.error(`❌ Error deleting category ${categoryToDelete.id}:`, error);
          }
        }
      } else {
        console.log(`✅ "${categoryName}" - No duplicates found`);
      }
    }
    
    console.log(`\n🎉 Cleanup completed!`);
    console.log(`📊 Summary:`);
    console.log(`   • Total categories found: ${categories.length}`);
    console.log(`   • Duplicate categories deleted: ${deletedCount}`);
    console.log(`   • Categories remaining: ${categories.length - deletedCount}`);
    
    // Show final category list
    console.log(`\n📋 Final Categories:`);
    const finalQuery = query(collection(db, 'categories'), orderBy('sortOrder', 'asc'));
    const finalSnapshot = await getDocs(finalQuery);
    
    finalSnapshot.forEach((doc, index) => {
      const data = doc.data();
      console.log(`${index + 1}. ${data.icon || '📁'} ${data.name} ${data.image ? '🖼️' : '❌'} ${data.color ? '🎨' : '⚫'}`);
    });
    
  } catch (error) {
    console.error('❌ Error during cleanup:', error);
  }
}

// Run the cleanup
cleanupDuplicateCategories();