# Firebase Integration Guide

## Step 1: Install Firebase

Run the following command in your terminal:

```bash
npm install firebase
```

## Step 2: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or select an existing project
3. Follow the setup wizard to create your project
4. Enable Google Analytics (optional)

## Step 3: Register Your Web App

1. In the Firebase Console, click on the web icon (</>) to add a web app
2. Register your app with a nickname (e.g., "Campus Cart Web")
3. Copy the Firebase configuration object

## Step 4: Configure Firebase in Your App

1. Open `src/config/firebase.js`
2. Replace the placeholder values with your actual Firebase configuration:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

## Step 5: Enable Firebase Authentication

1. In Firebase Console, go to "Authentication" in the left sidebar
2. Click "Get started"
3. Go to the "Sign-in method" tab
4. Enable "Email/Password" authentication
5. Click "Save"

## Step 6: Set Up Firestore Database

1. In Firebase Console, go to "Firestore Database"
2. Click "Create database"
3. Choose "Start in test mode" (for development) or "Start in production mode"
4. Select a Cloud Firestore location (choose closest to your users)
5. Click "Enable"

## Step 7: Configure Firestore Security Rules

Go to the "Rules" tab in Firestore and paste the security rules from `docs/FIREBASE_SCHEMA.md`.

For development, you can start with these basic rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read/write their own data
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Allow all authenticated users to read products and categories
    match /products/{productId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    match /categories/{categoryId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

## Step 8: Test the Integration

1. Start your development server: `npm run dev`
2. Navigate to `/signup` to create a new account
3. Check Firebase Console > Authentication to see the new user
4. Check Firestore Database to see the user document created

## Features Implemented

### Authentication
- ✅ User signup with email and password
- ✅ User login
- ✅ User data stored in Firestore
- ✅ Role-based user creation (customer, seller)
- ✅ Automatic redirect after signup

### User Data Structure
When a user signs up, the following data is stored in Firestore:

```javascript
{
  userId: "auto-generated-uid",
  email: "user@example.com",
  name: "User Name",
  phone: "optional-phone",
  role: "customer" or "seller",
  profileImage: "",
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
  isActive: true,
  isEmailVerified: false,
  totalOrders: 0,
  totalSpent: 0
}
```

## Next Steps

### 1. Update Login to Use Firebase

Update `src/hooks/useAuth.jsx` to use Firebase Authentication instead of mock data:

```javascript
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

// In the login function:
const login = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
    
    if (userDoc.exists()) {
      const userData = userDoc.data();
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      return userData;
    }
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};
```

### 2. Add Email Verification

```javascript
import { sendEmailVerification } from 'firebase/auth';

// After creating user:
await sendEmailVerification(userCredential.user);
```

### 3. Add Password Reset

Create a forgot password page:

```javascript
import { sendPasswordResetEmail } from 'firebase/auth';

const resetPassword = async (email) => {
  await sendPasswordResetEmail(auth, email);
};
```

### 4. Add More User Roles

For staff roles (delivery, support, coordinator), you'll need admin approval:

1. User signs up with role "staff"
2. Admin reviews and approves in admin panel
3. Admin sets `staffType` field in user document

### 5. Implement Firestore Queries

Example: Fetch user's orders:

```javascript
import { collection, query, where, getDocs } from 'firebase/firestore';

const fetchUserOrders = async (userId) => {
  const q = query(
    collection(db, 'orders'),
    where('customerId', '==', userId)
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};
```

## Troubleshooting

### Error: "Firebase: Error (auth/configuration-not-found)"
- Make sure you've replaced the placeholder values in `firebase.js` with your actual Firebase config

### Error: "Missing or insufficient permissions"
- Check your Firestore security rules
- Make sure the user is authenticated before accessing Firestore

### Error: "Firebase: Error (auth/email-already-in-use)"
- This email is already registered
- User should use the login page instead

## Security Best Practices

1. **Never commit Firebase config with real credentials to public repos**
2. **Use environment variables for sensitive data**
3. **Implement proper Firestore security rules**
4. **Validate user input on both client and server**
5. **Use Firebase Admin SDK for server-side operations**
6. **Enable App Check to protect against abuse**
7. **Monitor Firebase usage and set up billing alerts**

## Environment Variables (Optional)

Create a `.env` file in your project root:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

Then update `firebase.js`:

```javascript
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};
```

## Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Authentication Guide](https://firebase.google.com/docs/auth)
- [Firestore Documentation](https://firebase.google.com/docs/firestore)
- [Firebase Security Rules](https://firebase.google.com/docs/rules)
