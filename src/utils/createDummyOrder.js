import { db } from '../config/firebase';
import { collection, addDoc, serverTimestamp, getDocs, query, where, limit } from 'firebase/firestore';

export async function createDummyOrder() {
  try {
    // Fetch a real customer
    const usersQuery = query(
      collection(db, 'users'),
      where('role', '==', 'customer'),
      limit(1)
    );
    const usersSnapshot = await getDocs(usersQuery);
    
    let customerId = 'dummy-customer-id';
    let customerName = 'Test Customer';
    let customerEmail = 'customer@test.com';
    
    if (!usersSnapshot.empty) {
      const customer = usersSnapshot.docs[0];
      customerId = customer.id;
      customerName = customer.data().name;
      customerEmail = customer.data().email;
    }

    // Fetch a real product
    const productsQuery = query(
      collection(db, 'products'),
      where('isActive', '==', true),
      limit(1)
    );
    const productsSnapshot = await getDocs(productsQuery);
    
    let productData = {
      productId: 'dummy-product-id',
      productName: 'Test Product',
      productImage: 'https://via.placeholder.com/150',
      storeId: 'dummy-store-id',
      sellerId: 'dummy-seller-id',
      quantity: 2,
      price: 25000,
      discount: 0,
      subtotal: 50000
    };

    if (!productsSnapshot.empty) {
      const product = productsSnapshot.docs[0];
      const pData = product.data();
      productData = {
        productId: product.id,
        productName: pData.name,
        productImage: pData.images?.[0] || 'https://via.placeholder.com/150',
        storeId: pData.storeId,
        sellerId: pData.sellerId,
        quantity: 2,
        price: pData.price,
        discount: pData.discount || 0,
        subtotal: pData.price * 2
      };
    }

    const orderNumber = `ORD-2024-${Math.floor(Math.random() * 900000) + 100000}`;
    const subtotal = productData.subtotal;
    const shippingFee = 5000;
    const total = subtotal + shippingFee;

    const orderData = {
      orderNumber,
      customerId,
      customerName,
      customerEmail,
      customerPhone: '+256700123456',
      
      items: [productData],
      
      subtotal,
      discount: 0,
      shippingFee,
      tax: 0,
      total,
      currency: 'UGX',
      
      shippingAddress: {
        fullName: customerName,
        phone: '+256700123456',
        addressLine1: 'Makerere University',
        addressLine2: 'Main Campus',
        city: 'Kampala',
        state: 'Central Region',
        postalCode: '00256',
        latitude: 0.3476,
        longitude: 32.5825
      },
      
      paymentMethod: 'mobile_money',
      paymentStatus: 'paid',
      paymentDetails: {
        provider: 'MTN Mobile Money',
        transactionId: `TXN${Date.now()}`,
        paidAt: serverTimestamp()
      },
      
      status: 'pending',
      statusHistory: [{
        status: 'pending',
        timestamp: serverTimestamp(),
        note: 'Order placed successfully',
        updatedBy: customerId
      }],
      
      vendorApprovalStatus: 'pending',
      pickupQrCode: `PICKUP-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      pickupConfirmedByVendor: false,
      deliveryQrCode: `DELIVERY-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      deliveryConfirmedByCustomer: false,
      estimatedDeliveryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      notes: 'Please deliver between 2 PM and 5 PM',
      internalNotes: '',
      requiresDualConfirmation: true,
      customerConfirmed: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    const docRef = await addDoc(collection(db, 'orders'), orderData);
    
    return {
      success: true,
      orderId: docRef.id,
      orderNumber,
      total,
      message: 'Dummy order created successfully!'
    };
    
  } catch (error) {
    console.error('Error creating dummy order:', error);
    return {
      success: false,
      error: error.message
    };
  }
}
