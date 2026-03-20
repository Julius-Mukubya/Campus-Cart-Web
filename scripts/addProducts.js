import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp, getDocs, query, where } from 'firebase/firestore';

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

// Products data - converted from user's Flutter format
const products = [
  {
    name: 'Wireless Headphones',
    price: 85000,
    rating: 4.8,
    discount: 20,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
    description: 'Premium wireless headphones with noise cancellation and superior sound quality.',
  },
  {
    name: 'Smart Watch',
    price: 120000,
    rating: 4.6,
    discount: 15,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
    description: 'Advanced smartwatch with fitness tracking and health monitoring features.',
  },
  {
    name: 'Designer T-Shirt',
    price: 45000,
    rating: 4.9,
    discount: 25,
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop',
    description: 'Premium cotton t-shirt with modern design and comfortable fit.',
  },
  {
    name: 'Coffee Maker',
    price: 95000,
    rating: 4.7,
    discount: 18,
    category: 'Home',
    image: 'https://images.unsplash.com/photo-1608354580875-30bd4168b351?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    description: 'Automatic coffee maker with programmable settings and thermal carafe.',
  },
  {
    name: 'Running Shoes',
    price: 75000,
    rating: 4.5,
    discount: 30,
    category: 'Sports',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop',
    description: 'Lightweight running shoes with excellent cushioning and breathable material.',
  },
  {
    name: 'Bluetooth Speaker',
    price: 42000,
    rating: 4.8,
    discount: 22,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=400&fit=crop',
    description: 'Portable Bluetooth speaker with rich bass and long battery life.',
  },
  {
    name: 'Table Lamp',
    price: 35000,
    rating: 4.6,
    discount: 12,
    category: 'Home',
    image: 'https://images.unsplash.com/photo-1574025876844-6c9ba8602866?q=80&w=1121&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    description: 'Modern LED table lamp with adjustable brightness and USB charging port.',
  },
  {
    name: 'Yoga Mat',
    price: 25000,
    rating: 4.4,
    discount: 28,
    category: 'Sports',
    image: 'https://images.unsplash.com/photo-1637157216470-d92cd2edb2e8?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    description: 'Non-slip yoga mat with extra cushioning for comfortable workouts.',
  },
  {
    name: 'Organic Coffee Beans',
    price: 32000,
    rating: 4.7,
    discount: 15,
    category: 'Groceries',
    image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=400&fit=crop',
    description: 'Premium organic coffee beans with rich aroma and smooth taste.',
  },
  {
    name: 'Fresh Fruit Basket',
    price: 45000,
    rating: 4.8,
    discount: 10,
    category: 'Groceries',
    image: 'https://images.unsplash.com/photo-1760113724916-a87ffecd8e22?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    description: 'Assorted fresh fruits including apples, oranges, and bananas.',
  },
  {
    name: 'The Great Gatsby',
    price: 28000,
    rating: 4.9,
    discount: 20,
    category: 'Books',
    image: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400&h=400&fit=crop',
    description: 'Classic American novel by F. Scott Fitzgerald.',
  },
  {
    name: 'Programming Guide',
    price: 55000,
    rating: 4.6,
    discount: 25,
    category: 'Books',
    image: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400&h=400&fit=crop',
    description: 'Comprehensive guide to modern programming languages and techniques.',
  }
];

// Function to get category ID by name
async function getCategoryId(categoryName) {
  try {
    const categoriesQuery = query(
      collection(db, 'categories'),
      where('name', '==', categoryName)
    );
    const querySnapshot = await getDocs(categoriesQuery);
    
    if (!querySnapshot.empty) {
      return querySnapshot.docs[0].id;
    } else {
      console.warn(`Category "${categoryName}" not found`);
      return null;
    }
  } catch (error) {
    console.error(`Error finding category "${categoryName}":`, error);
    return null;
  }
}

// Function to generate SKU
function generateSKU(productName, categoryName) {
  const nameCode = productName.replace(/\s+/g, '').substring(0, 4).toUpperCase();
  const categoryCode = categoryName.substring(0, 3).toUpperCase();
  const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${categoryCode}-${nameCode}-${randomNum}`;
}

// Function to calculate discounted price
function calculateDiscountedPrice(originalPrice, discountPercent) {
  return Math.round(originalPrice * (1 - discountPercent / 100));
}

async function addProducts() {
  console.log('🚀 Starting to add products to Firebase...');
  
  try {
    const productsCollection = collection(db, 'products');
    let addedCount = 0;
    
    for (const product of products) {
      // Get category ID
      const categoryId = await getCategoryId(product.category);
      
      if (!categoryId) {
        console.log(`⏭️ Skipping "${product.name}" - category "${product.category}" not found`);
        continue;
      }
      
      // Calculate discounted price
      const discountedPrice = calculateDiscountedPrice(product.price, product.discount);
      
      const productData = {
        name: product.name,
        description: product.description,
        price: product.price,
        discountedPrice: discountedPrice,
        discountPercent: product.discount,
        categoryId: categoryId,
        categoryName: product.category,
        images: [product.image],
        rating: product.rating,
        reviewCount: Math.floor(Math.random() * 100) + 10, // Random review count
        sku: generateSKU(product.name, product.category),
        stock: Math.floor(Math.random() * 50) + 10, // Random stock between 10-60
        status: 'active',
        featured: Math.random() > 0.7, // 30% chance of being featured
        tags: [],
        specifications: {},
        weight: null,
        dimensions: null,
        brand: null,
        model: null,
        warranty: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        // Add some random seller info (you can modify this)
        sellerId: 'default-seller',
        sellerName: 'Campus Cart Store'
      };
      
      const docRef = await addDoc(productsCollection, productData);
      console.log(`✅ Added product "${product.name}" with ID: ${docRef.id}`);
      addedCount++;
    }
    
    console.log(`🎉 Successfully added ${addedCount} products!`);
    console.log('\n📋 Products Summary:');
    
    // Group products by category
    const productsByCategory = {};
    products.forEach(product => {
      if (!productsByCategory[product.category]) {
        productsByCategory[product.category] = [];
      }
      productsByCategory[product.category].push(product);
    });
    
    Object.keys(productsByCategory).forEach(category => {
      console.log(`\n${category}:`);
      productsByCategory[category].forEach(product => {
        const discountedPrice = calculateDiscountedPrice(product.price, product.discount);
        console.log(`  • ${product.name} - UGX ${discountedPrice.toLocaleString()} (${product.discount}% off)`);
      });
    });
    
  } catch (error) {
    console.error('❌ Error adding products:', error);
  }
}

// Run the script
addProducts();