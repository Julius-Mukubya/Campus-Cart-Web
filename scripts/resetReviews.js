import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, updateDoc, doc } from 'firebase/firestore';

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

async function resetReviews() {
  console.log('🔄 Resetting all product review counts to 0...');
  const snapshot = await getDocs(collection(db, 'products'));
  let count = 0;
  for (const docSnapshot of snapshot.docs) {
    await updateDoc(doc(db, 'products', docSnapshot.id), { reviewCount: 0, rating: 0 });
    console.log(`✅ Reset "${docSnapshot.data().name}"`);
    count++;
  }
  console.log(`\n🎉 Done! Reset ${count} products.`);
}

resetReviews();
