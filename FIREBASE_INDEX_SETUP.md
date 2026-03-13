# Firebase Index Setup Guide

## Issue
You're seeing this error:
```
FirebaseError: The query requires an index. You can create it here: https://console.firebase.google.com/...
```

## Solution

### Option 1: Click the Link (Easiest)
1. Click the link in the error message in your browser console
2. It will take you directly to Firebase Console with the index pre-configured
3. Click "Create Index"
4. Wait 2-5 minutes for the index to build
5. Refresh your app

### Option 2: Manual Setup
If the link doesn't work, follow these steps:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `campus-cart-68fb5`
3. Click on "Firestore Database" in the left menu
4. Click on the "Indexes" tab
5. Click "Create Index"
6. Configure the index:
   - **Collection ID**: `products`
   - **Fields to index**:
     - Field: `storeId`, Order: `Ascending`
     - Field: `createdAt`, Order: `Descending`
   - **Query scope**: Collection
7. Click "Create"
8. Wait for the index to build (status will change from "Building" to "Enabled")

## Why This Happens
Firebase requires composite indexes when you query with:
- Multiple `where` clauses
- A combination of `where` and `orderBy`
- Multiple `orderBy` clauses

In your case, the Products page queries:
```javascript
query(
  collection(db, 'products'),
  where('storeId', '==', storeId),
  orderBy('createdAt', 'desc')
)
```

This requires a composite index on `storeId` (ascending) and `createdAt` (descending).

## Additional Indexes You May Need

Based on your schema, you might need these indexes later:

### Products Collection
1. `storeId` (Ascending) + `createdAt` (Descending) ✓ (current issue)
2. `category` (Ascending) + `createdAt` (Descending)
3. `status` (Ascending) + `createdAt` (Descending)

### Categories Collection
- `order` (Ascending) - Single field index (usually auto-created)

### Orders Collection (for future)
- `customerId` (Ascending) + `createdAt` (Descending)
- `status` (Ascending) + `createdAt` (Descending)

## Pro Tip
Firebase will show you the exact link to create any missing index when you encounter the error. Always use that link as it pre-fills the correct configuration!
