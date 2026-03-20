# Category Setup Guide

This guide explains how to add the default categories to your Firebase database.

## 📋 Categories to be Added

The following categories will be added with emoji icons:

1. 🏪 **All** - All products and categories
2. 📱 **Electronics** - Phones, laptops, gadgets and electronic devices
3. 👕 **Fashion** - Clothing, shoes, accessories and fashion items
4. 🏠 **Home** - Home decor, furniture and household items
5. ⚽ **Sports** - Sports equipment, fitness gear and outdoor activities
6. 🛒 **Groceries** - Food, beverages and grocery items
7. 📚 **Books** - Textbooks, novels, educational materials and stationery

## 🚀 How to Add Categories

### Method 1: Using the Setup Page (Recommended)
1. Navigate to `/setup` in your app (http://localhost:5173/setup)
2. Click the "Add Categories" button
3. Wait for the success message
4. Click "View Categories" to see the added categories

### Method 2: Using Browser Console
1. Open your app in the browser
2. Open Developer Tools (F12)
3. Go to the Console tab
4. Run: `await window.addCategories()`
5. Check the console for success messages

### Method 3: Using Node.js Script
1. Run: `node scripts/addCategories.js`
2. Check the console output for results

## ✅ What Gets Added

Each category includes:
- **Name**: Category name (e.g., "Electronics")
- **Description**: Detailed description
- **Icon**: Emoji icon for display
- **SVG Icon**: Alternative SVG icon for web use
- **Slug**: URL-friendly version (e.g., "electronics")
- **Sort Order**: Display order (1-7)
- **Active Status**: All categories are active by default
- **Product Count**: Starts at 0, will be updated as products are added
- **Timestamps**: Created and updated timestamps

## 🔍 Verification

After adding categories, you can verify they were added by:

1. **In the App**: Go to Categories page (`/categories`)
2. **In Firebase Console**: Check the `categories` collection
3. **Browser Console**: Run `await window.getCategories()`

## 🛡️ Safety Features

- **Duplicate Prevention**: Existing categories won't be duplicated
- **Error Handling**: Comprehensive error handling and logging
- **Rollback Safe**: No data is modified, only added

## 📊 Expected Output

When successful, you should see:
```
🚀 Starting to add categories to Firebase...
✅ Added category "All" with ID: abc123
✅ Added category "Electronics" with ID: def456
...
🎉 Categories operation completed!
📊 Summary: 7 added, 0 skipped
```

## 🔧 Troubleshooting

### Categories Already Exist
- **Message**: "Category already exists, skipping..."
- **Solution**: This is normal, existing categories are preserved

### Permission Errors
- **Issue**: Firebase permission denied
- **Solution**: Ensure you're logged in as an admin user

### Network Errors
- **Issue**: Failed to connect to Firebase
- **Solution**: Check internet connection and Firebase configuration

### Import Errors
- **Issue**: Module import failures
- **Solution**: Ensure all files are properly saved and the dev server is running

## 🎨 Icon Information

### Emoji Icons
- Used for display in the app
- Work across all platforms and browsers
- Fallback to text if emojis aren't supported

### SVG Icons
- Alternative vector icons provided
- Can be used for more consistent styling
- Scalable and customizable

## 🔄 Future Updates

To add more categories later:
1. Edit `src/utils/addCategories.js`
2. Add new category objects to the array
3. Run the setup process again
4. Only new categories will be added

## 📝 Category Schema

Each category follows this structure:
```javascript
{
  name: "Category Name",
  description: "Category description",
  icon: "🏪", // Emoji icon
  iconType: "emoji",
  svgIcon: "<svg>...</svg>", // SVG alternative
  isActive: true,
  sortOrder: 1,
  productCount: 0,
  slug: "category-name",
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp()
}
```

## 🎯 Next Steps

After adding categories:
1. **Add Products**: Use the Products page to add items to categories
2. **Update Product Count**: This happens automatically when products are added
3. **Customize Icons**: Replace emoji icons with custom images if needed
4. **Configure Display**: Adjust category display in your app components

The categories are now ready to be used throughout your Campus Cart application!