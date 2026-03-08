# Firebase Setup - Complete ✅

## What's Been Configured

### 1. Firebase Integration Files Created
- ✅ `src/config/firebase.js` - Firebase configuration (credentials added)
- ✅ `src/features/Auth/SignupForm.jsx` - Signup form with Firebase
- ✅ `src/features/Auth/SignupPage.jsx` - Signup page
- ✅ `src/hooks/useAuth.jsx` - Updated to use Firebase Authentication

### 2. Authentication Features
- ✅ User signup with email/password
- ✅ User login with Firebase Authentication
- ✅ User data stored in Firestore
- ✅ Role-based signup (Customer/Seller)
- ✅ Automatic session management
- ✅ Logout functionality
- ✅ Error handling for Firebase errors

### 3. UI Updates
- ✅ Split-screen auth layout (logo left, form right)
- ✅ Blue gradient background on left side
- ✅ White logo and text on left
- ✅ Signup link added to login page
- ✅ Responsive design for mobile

## Next Steps

### 1. Install Firebase Package
Run this command in your terminal:
```bash
npm install firebase
```

### 2. Test Signup
1. Start your dev server: `npm run dev`
2. Go to `/signup`
3. Create a new account
4. Check Firebase Console → Authentication to see the new user
5. Check Firestore Database → users collection to see user data

### 3. Test Login
1. Go to `/login`
2. Login with the account you just created
3. You should be redirected to the dashboard

## Firebase Console Checklist

Make sure you've completed these in Firebase Console:

- ✅ Created Firebase project
- ✅ Added web app to project
- ✅ Copied config to `src/config/firebase.js`
- ✅ Enabled Email/Password authentication
- ✅ Created Firestore database
- ✅ Set up Firestore security rules (optional for now)

## User Data Structure

When a user signs up, this data is stored in Firestore:

```javascript
{
  userId: "firebase-uid",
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

## How It Works

### Signup Flow
1. User fills signup form
2. Firebase creates authentication account
3. User document created in Firestore
4. User data stored in localStorage
5. Redirect to dashboard based on role

### Login Flow
1. User enters email/password
2. Firebase authenticates user
3. User data fetched from Firestore
4. User data stored in localStorage
5. Redirect to dashboard based on role

### Session Management
- Firebase automatically manages sessions
- `onAuthStateChanged` listener keeps user logged in
- User data synced with Firestore on login
- Logout clears Firebase session and localStorage

## Error Handling

The app handles these Firebase errors:
- Invalid email or password
- Email already in use
- Weak password
- Invalid email format
- Account disabled
- Too many login attempts

## Security Notes

### Current Setup (Development)
- Firebase config is in source code
- Test mode Firestore rules (anyone can read/write)

### For Production
1. Move Firebase config to environment variables
2. Set up proper Firestore security rules
3. Enable email verification
4. Add password reset functionality
5. Implement rate limiting
6. Set up Firebase App Check

## Firestore Security Rules (Basic)

For development, you can use these basic rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own data
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Public read for products and categories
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

## Troubleshooting

### "Firebase not installed" error
Run: `npm install firebase`

### "Configuration not found" error
Check that you've replaced placeholder values in `src/config/firebase.js`

### "Permission denied" error
Check Firestore security rules in Firebase Console

### User not redirecting after login
Check that user document exists in Firestore with correct role field

## Additional Features to Implement

### Email Verification
```javascript
import { sendEmailVerification } from 'firebase/auth';
await sendEmailVerification(user);
```

### Password Reset
```javascript
import { sendPasswordResetEmail } from 'firebase/auth';
await sendPasswordResetEmail(auth, email);
```

### Update Profile
```javascript
import { updateProfile } from 'firebase/auth';
await updateProfile(auth.currentUser, {
  displayName: "New Name",
  photoURL: "https://example.com/photo.jpg"
});
```

### Delete Account
```javascript
import { deleteUser } from 'firebase/auth';
await deleteUser(auth.currentUser);
```

## Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Auth Guide](https://firebase.google.com/docs/auth/web/start)
- [Firestore Guide](https://firebase.google.com/docs/firestore/quickstart)
- [Security Rules](https://firebase.google.com/docs/rules)

## Support

If you encounter any issues:
1. Check browser console for errors
2. Check Firebase Console for authentication/database issues
3. Verify Firebase config is correct
4. Ensure Firebase package is installed
5. Check that Authentication and Firestore are enabled in Firebase Console
