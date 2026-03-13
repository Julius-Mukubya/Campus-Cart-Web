// Copy and paste this into your browser console while on the app
// Make sure you're logged in first

import { db } from '../src/config/firebase.js';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

async function addDummyOrder() {
  const orderData = {
    orderNumber: `ORD-2024-${Math.floor(Math.random() * 900000) + 100000}`,
    customerId: "REPLACE_WITH_CUSTOMER_ID",
    customerName: "Test Customer",
    customerEmail: "customer@test.com",
    customerPhone: "+256700123456",
    
    items: [
      {
        productId: "REPLACE_WITH_PRODUCT_ID",
        productName: "Test Product",
        productImage: "https://via.placeholder.com/150",
        storeId: "REPLACE_WITH_STORE_ID",
        sellerId: "REPLACE_WITH_SELLER_ID",
        quantity: 2,
        price: 25000,
        discount: 0,
        subtotal: 50000
      }
    ],
    
    subtotal: 50000,
    discount: 0,
    shippingFee: 5000,
    tax: 0,
    total: 55000,
    currency: "UGX",
    
    shippingAddress: {
      fullName: "Test Customer",
      phone: "+256700123456",
      addressLine1: "Makerere University",
      addressLine2: "Main Campus",
      city: "Kampala",
      state: "Central",
      postalCode: "00256",
      latitude: 0.3476,
      longitude: 32.5825
    },
    
    paymentMethod: "mobile_money",
    paymentStatus: "paid",
    paymentDetails: {
      provider: "MTN",
      transactionId: `TXN${Date.now()}`,
      paidAt: serverTimestamp()
    },
    
    status: "pending",
    statusHistory: [{
      status: "pending",
      timestamp: serverTimestamp(),
      note: "Order placed",
      updatedBy: "REPLACE_WITH_CUSTOMER_ID"
    }],
    
    vendorApprovalStatus: "pending",
    pickupQrCode: `PICKUP-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
    pickupConfirmedByVendor: false,
    deliveryQrCode: `DELIVERY-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
    deliveryConfirmedByCustomer: false,
    estimatedDeliveryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    notes: "Test order",
    requiresDualConfirmation: true,
    customerConfirmed: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  const docRef = await addDoc(collection(db, 'orders'), orderData);
  console.log('Order created:', docRef.id);
  return docRef.id;
}

addDummyOrder();
