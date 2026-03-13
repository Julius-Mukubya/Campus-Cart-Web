import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDWLN5yyBxVLKeyT7xGPKxWLqJqxqxqxqx",
  authDomain: "campus-cart-68fb5.firebaseapp.com",
  projectId: "campus-cart-68fb5",
  storageBucket: "campus-cart-68fb5.firebasestorage.app",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdefghijklmnop"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function addDummyOrder() {
  try {
    const orderData = {
      orderNumber: `ORD-2024-${Math.floor(Math.random() * 900000) + 100000}`,
      customerId: "CUSTOMER_USER_ID", // Replace with actual customer ID
      customerName: "John Doe",
      customerEmail: "john.doe@example.com",
      customerPhone: "+256700000000",
      
      items: [
        {
          productId: "PRODUCT_ID_1", // Replace with actual product ID
          productName: "Sample Product 1",
          productImage: "https://via.placeholder.com/150",
          storeId: "STORE_ID", // Replace with actual store ID
          sellerId: "SELLER_USER_ID", // Replace with actual seller ID
          quantity: 2,
          price: 25000,
          discount: 0,
          subtotal: 50000,
          variant: {
            size: "M",
            color: "Blue"
          }
        },
        {
          productId: "PRODUCT_ID_2",
          productName: "Sample Product 2",
          productImage: "https://via.placeholder.com/150",
          storeId: "STORE_ID",
          sellerId: "SELLER_USER_ID",
          quantity: 1,
          price: 15000,
          discount: 2000,
          subtotal: 13000
        }
      ],
      
      subtotal: 63000,
      discount: 2000,
      shippingFee: 5000,
      tax: 0,
      total: 66000,
      currency: "UGX",
      
      shippingAddress: {
        fullName: "John Doe",
        phone: "+256700000000",
        addressLine1: "Makerere University",
        addressLine2: "Main Hall, Room 204",
        city: "Kampala",
        state: "Central Region",
        postalCode: "00256",
        latitude: 0.3476,
        longitude: 32.5825
      },
      
      paymentMethod: "mobile_money",
      paymentStatus: "paid",
      paymentDetails: {
        provider: "MTN Mobile Money",
        transactionId: `TXN${Date.now()}`,
        paidAt: new Date()
      },
      
      status: "pending",
      statusHistory: [
        {
          status: "pending",
          timestamp: new Date(),
          note: "Order placed successfully",
          updatedBy: "CUSTOMER_USER_ID"
        }
      ],
      
      vendorApprovalStatus: "pending",
      
      pickupQrCode: `PICKUP-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      pickupConfirmedByVendor: false,
      
      deliveryQrCode: `DELIVERY-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      deliveryConfirmedByCustomer: false,
      
      estimatedDeliveryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
      
      notes: "Please deliver between 2 PM and 5 PM",
      internalNotes: "",
      
      requiresDualConfirmation: true,
      customerConfirmed: false,
      
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    const docRef = await addDoc(collection(db, 'orders'), orderData);
    console.log('✅ Dummy order created successfully!');
    console.log('Order ID:', docRef.id);
    console.log('Order Number:', orderData.orderNumber);
    console.log('Total:', `${orderData.total.toLocaleString()} ${orderData.currency}`);
    console.log('\n📝 Note: Replace placeholder IDs with actual IDs from your Firebase:');
    console.log('   - CUSTOMER_USER_ID');
    console.log('   - PRODUCT_ID_1, PRODUCT_ID_2');
    console.log('   - STORE_ID');
    console.log('   - SELLER_USER_ID');
    
  } catch (error) {
    console.error('❌ Error creating dummy order:', error);
  }
}

addDummyOrder();
