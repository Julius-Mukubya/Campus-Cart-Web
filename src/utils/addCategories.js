import { collection, addDoc, serverTimestamp, getDocs, query, where } from 'firebase/firestore';
import { db } from '../config/firebase';

// Categories data with emoji icons and SVG alternatives
const categories = [
  {
    name: 'All',
    description: 'All products and categories',
    icon: '🏪', // Store emoji
    iconType: 'emoji',
    svgIcon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="3" y="3" width="7" height="7"/>
      <rect x="14" y="3" width="7" height="7"/>
      <rect x="14" y="14" width="7" height="7"/>
      <rect x="3" y="14" width="7" height="7"/>
    </svg>`,
    isActive: true,
    sortOrder: 1
  },
  {
    name: 'Electronics',
    description: 'Phones, laptops, gadgets and electronic devices',
    icon: '📱', // Mobile phone emoji
    iconType: 'emoji',
    svgIcon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="5" y="2" width="14" height="20" rx="2" ry="2"/>
      <line x1="12" y1="18" x2="12.01" y2="18"/>
    </svg>`,
    isActive: true,
    sortOrder: 2
  },
  {
    name: 'Fashion',
    description: 'Clothing, shoes, accessories and fashion items',
    icon: '👕', // T-shirt emoji
    iconType: 'emoji',
    svgIcon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M20.38 3.46L16 2a4 4 0 01-8 0L3.62 3.46a2 2 0 00-1.34 2.23l.58 3.47a1 1 0 00.99.84H6v10c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V10h2.15a1 1 0 00.99-.84l.58-3.47a2 2 0 00-1.34-2.23z"/>
    </svg>`,
    isActive: true,
    sortOrder: 3
  },
  {
    name: 'Home',
    description: 'Home decor, furniture and household items',
    icon: '🏠', // House emoji
    iconType: 'emoji',
    svgIcon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
      <polyline points="9,22 9,12 15,12 15,22"/>
    </svg>`,
    isActive: true,
    sortOrder: 4
  },
  {
    name: 'Sports',
    description: 'Sports equipment, fitness gear and outdoor activities',
    icon: '⚽', // Soccer ball emoji
    iconType: 'emoji',
    svgIcon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="10"/>
      <path d="M12 2a14.5 14.5 0 000 20 14.5 14.5 0 000-20"/>
      <path d="M2 12h20"/>
    </svg>`,
    isActive: true,
    sortOrder: 5
  },
  {
    name: 'Groceries',
    description: 'Food, beverages and grocery items',
    icon: '🛒', // Shopping cart emoji
    iconType: 'emoji',
    svgIcon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="9" cy="21" r="1"/>
      <circle cx="20" cy="21" r="1"/>
      <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
    </svg>`,
    isActive: true,
    sortOrder: 6
  },
  {
    name: 'Books',
    description: 'Textbooks, novels, educational materials and stationery',
    icon: '📚', // Books emoji
    iconType: 'emoji',
    svgIcon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M4 19.5A2.5 2.5 0 016.5 17H20"/>
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/>
    </svg>`,
    isActive: true,
    sortOrder: 7
  }
];

/**
 * Check if a category already exists
 */
async function categoryExists(categoryName) {
  try {
    const categoriesCollection = collection(db, 'categories');
    const q = query(categoriesCollection, where('name', '==', categoryName));
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  } catch (error) {
    console.error('Error checking category existence:', error);
    return false;
  }
}

/**
 * Add categories to Firebase Firestore
 */
export async function addCategories() {
  console.log('🚀 Starting to add categories to Firebase...');
  
  try {
    const categoriesCollection = collection(db, 'categories');
    let addedCount = 0;
    let skippedCount = 0;
    
    for (const category of categories) {
      // Check if category already exists
      const exists = await categoryExists(category.name);
      
      if (exists) {
        console.log(`⏭️ Category "${category.name}" already exists, skipping...`);
        skippedCount++;
        continue;
      }
      
      const categoryData = {
        ...category,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        productCount: 0, // Will be updated as products are added
        slug: category.name.toLowerCase().replace(/\s+/g, '-')
      };
      
      const docRef = await addDoc(categoriesCollection, categoryData);
      console.log(`✅ Added category "${category.name}" with ID: ${docRef.id}`);
      addedCount++;
    }
    
    console.log(`🎉 Categories operation completed!`);
    console.log(`📊 Summary: ${addedCount} added, ${skippedCount} skipped`);
    
    if (addedCount > 0) {
      console.log('\n📋 Added Categories:');
      categories.forEach((cat, index) => {
        console.log(`${index + 1}. ${cat.icon} ${cat.name} - ${cat.description}`);
      });
    }
    
    return { success: true, added: addedCount, skipped: skippedCount };
  } catch (error) {
    console.error('❌ Error adding categories:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Get all categories from Firebase
 */
export async function getCategories() {
  try {
    const categoriesCollection = collection(db, 'categories');
    const querySnapshot = await getDocs(categoriesCollection);
    
    const categories = [];
    querySnapshot.forEach((doc) => {
      categories.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    return categories.sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
}

// Make functions available globally for browser console
if (typeof window !== 'undefined') {
  window.addCategories = addCategories;
  window.getCategories = getCategories;
}