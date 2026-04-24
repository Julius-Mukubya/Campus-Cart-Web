import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, deleteDoc, doc, addDoc, serverTimestamp, query, where } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyB0FYGr9URrU2GuZboBCY1gGyOXbJLt6RQ",
  authDomain: "campus-cart-68fb5.firebaseapp.com",
  projectId: "campus-cart-68fb5",
  storageBucket: "campus-cart-68fb5.firebasestorage.app",
  messagingSenderId: "909954943991",
  appId: "1:909954943991:web:a9a5633ef466ff05d23cf2",
  measurementId: "G-007Z2W2DBM"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const products = [
  { name: 'Wireless Headphones', price: 85000, rating: 4.8, discount: 20, category: 'Electronics', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop', description: 'Premium wireless headphones with noise cancellation and superior sound quality.' },
  { name: 'Smart Watch', price: 120000, rating: 4.6, discount: 15, category: 'Electronics', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop', description: 'Advanced smartwatch with fitness tracking and health monitoring features.' },
  { name: 'Bluetooth Speaker', price: 42000, rating: 4.8, discount: 22, category: 'Electronics', image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=400&fit=crop', description: 'Portable Bluetooth speaker with rich bass and long battery life.' },
  { name: 'Designer T-Shirt', price: 45000, rating: 4.9, discount: 25, category: 'Fashion', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop', description: 'Premium cotton t-shirt with modern design and comfortable fit.' },
  { name: 'Coffee Maker', price: 95000, rating: 4.7, discount: 18, category: 'Home', image: 'https://images.unsplash.com/photo-1608354580875-30bd4168b351?q=80&w=687&auto=format&fit=crop', description: 'Automatic coffee maker with programmable settings and thermal carafe.' },
  { name: 'Table Lamp', price: 35000, rating: 4.6, discount: 12, category: 'Home', image: 'https://images.unsplash.com/photo-1574025876844-6c9ba8602866?q=80&w=1121&auto=format&fit=crop', description: 'Modern LED table lamp with adjustable brightness and USB charging port.' },
  { name: 'Running Shoes', price: 75000, rating: 4.5, discount: 30, category: 'Sports', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop', description: 'Lightweight running shoes with excellent cushioning and breathable material.' },
  { name: 'Yoga Mat', price: 25000, rating: 4.4, discount: 28, category: 'Sports', image: 'https://images.unsplash.com/photo-1637157216470-d92cd2edb2e8?q=80&w=1170&auto=format&fit=crop', description: 'Non-slip yoga mat with extra cushioning for comfortable workouts.' },
  { name: 'Organic Coffee Beans', price: 32000, rating: 4.7, discount: 15, category: 'Groceries', image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=400&fit=crop', description: 'Premium organic coffee beans with rich aroma and smooth taste.' },
  { name: 'Fresh Fruit Basket', price: 45000, rating: 4.8, discount: 10, category: 'Groceries', image: 'https://images.unsplash.com/photo-1760113724916-a87ffecd8e22?q=80&w=687&auto=format&fit=crop', description: 'Assorted fresh fruits including apples, oranges, and bananas.' },
  { name: 'The Great Gatsby', price: 28000, rating: 4.9, discount: 20, category: 'Books', image: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400&h=400&fit=crop', description: 'Classic American novel by F. Scott Fitzgerald.' },
  { name: 'Programming Guide', price: 55000, rating: 4.6, discount: 25, category: 'Books', image: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400&h=400&fit=crop', description: 'Comprehensive guide to modern programming languages and techniques.' }
];

async function getCategoryId(categoryName) {
  const q = query(collection(db, 'categories'), where('name', '==', categoryName));
  const snapshot = await getDocs(q);
  return snapshot.empty ? null : snapshot.docs[0].id;
}

function generateSKU(productName, categoryName) {
  const nameCode = productName.replace(/\s+/g, '').substring(0, 4).toUpperCase();
  const categoryCode = categoryName.substring(0, 3).toUpperCase();
  const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${categoryCode}-${nameCode}-${randomNum}`;
}

async function resetProducts() {
  // Step 1: Delete all existing products
  console.log('🗑️  Deleting all existing products...');
  const allProducts = await getDocs(collection(db, 'products'));
  let deletedCount = 0;
  for (const docSnapshot of allProducts.docs) {
    await deleteDoc(doc(db, 'products', docSnapshot.id));
    deletedCount++;
  }
  console.log(`✅ Deleted ${deletedCount} products\n`);

  // Step 2: Re-upload clean products
  console.log('🚀 Uploading fresh products...');
  let addedCount = 0;
  for (const product of products) {
    const categoryId = await getCategoryId(product.category);
    if (!categoryId) {
      console.warn(`⚠️  Skipping "${product.name}" - category "${product.category}" not found`);
      continue;
    }

    const discountedPrice = Math.round(product.price * (1 - product.discount / 100));

    await addDoc(collection(db, 'products'), {
      name: product.name,
      description: product.description,
      price: product.price,
      discountedPrice,
      discountPercent: product.discount,
      categoryId,
      categoryName: product.category,
      images: [product.image],
      rating: product.rating,
      reviewCount: Math.floor(Math.random() * 100) + 10,
      sku: generateSKU(product.name, product.category),
      stock: Math.floor(Math.random() * 50) + 10,
      status: 'active',
      featured: Math.random() > 0.7,
      sellerId: 'default-seller',
      sellerName: 'Campus Cart Store',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    console.log(`✅ Added "${product.name}" (UGX ${discountedPrice.toLocaleString()} after ${product.discount}% off)`);
    addedCount++;
  }

  console.log(`\n🎉 Done! ${addedCount} products uploaded cleanly.`);
}

resetProducts();
