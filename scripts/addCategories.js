import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';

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

// Categories data with images, descriptions, and colors from Flutter app
const categories = [
  {
    name: 'Electronics',
    description: 'Phones, Laptops & More',
    icon: '📱', // Mobile phone emoji
    iconType: 'emoji',
    svgIcon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="5" y="2" width="14" height="20" rx="2" ry="2"/>
      <line x1="12" y1="18" x2="12.01" y2="18"/>
    </svg>`,
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&h=400&fit=crop',
    color: '#4285F4', // Blue
    isActive: true,
    sortOrder: 1
  },
  {
    name: 'Fashion',
    description: 'Clothes, Shoes & Style',
    icon: '👕', // T-shirt emoji
    iconType: 'emoji',
    svgIcon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M20.38 3.46L16 2a4 4 0 01-8 0L3.62 3.46a2 2 0 00-1.34 2.23l.58 3.47a1 1 0 00.99.84H6v10c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V10h2.15a1 1 0 00.99-.84l.58-3.47a2 2 0 00-1.34-2.23z"/>
    </svg>`,
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=400&fit=crop',
    color: '#E91E63', // Pink
    isActive: true,
    sortOrder: 2
  },
  {
    name: 'Home',
    description: 'Furniture & Decor',
    icon: '🏠', // House emoji
    iconType: 'emoji',
    svgIcon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
      <polyline points="9,22 9,12 15,12 15,22"/>
    </svg>`,
    image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=400&fit=crop',
    color: '#4CAF50', // Green
    isActive: true,
    sortOrder: 3
  },
  {
    name: 'Sports',
    description: 'Fitness & Outdoor',
    icon: '⚽', // Soccer ball emoji
    iconType: 'emoji',
    svgIcon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="10"/>
      <path d="M12 2a14.5 14.5 0 000 20 14.5 14.5 0 000-20"/>
      <path d="M2 12h20"/>
    </svg>`,
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop',
    color: '#FF9800', // Orange
    isActive: true,
    sortOrder: 4
  },
  {
    name: 'Groceries',
    description: 'Food & Beverages',
    icon: '🛒', // Shopping cart emoji
    iconType: 'emoji',
    svgIcon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="9" cy="21" r="1"/>
      <circle cx="20" cy="21" r="1"/>
      <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
    </svg>`,
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&h=400&fit=crop',
    color: '#8BC34A', // Light green
    isActive: true,
    sortOrder: 5
  },
  {
    name: 'Books',
    description: 'Education & Literature',
    icon: '📚', // Books emoji
    iconType: 'emoji',
    svgIcon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M4 19.5A2.5 2.5 0 016.5 17H20"/>
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/>
    </svg>`,
    image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=400&fit=crop',
    color: '#9C27B0', // Purple
    isActive: true,
    sortOrder: 6
  }
];

async function addCategories() {
  console.log('🚀 Starting to add categories to Firebase...');
  
  try {
    const categoriesCollection = collection(db, 'categories');
    
    for (const category of categories) {
      const categoryData = {
        ...category,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        productCount: 0, // Will be updated as products are added
        slug: category.name.toLowerCase().replace(/\s+/g, '-')
      };
      
      const docRef = await addDoc(categoriesCollection, categoryData);
      console.log(`✅ Added category "${category.name}" with ID: ${docRef.id}`);
    }
    
    console.log('🎉 All categories added successfully!');
    console.log('\n📋 Categories Summary:');
    categories.forEach((cat, index) => {
      console.log(`${index + 1}. ${cat.icon} ${cat.name} - ${cat.description}`);
    });
    
  } catch (error) {
    console.error('❌ Error adding categories:', error);
  }
}

// Run the script
addCategories();