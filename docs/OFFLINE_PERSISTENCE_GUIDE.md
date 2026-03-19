# IndexedDB Persistence Guide

This guide explains how offline persistence has been implemented in the Campus Cart application using Firebase Firestore's IndexedDB persistence with the modern Firebase v9+ SDK.

## What's Been Implemented

### 1. Firebase Configuration (`src/config/firebase.js`)
- **Standard Firestore Initialization**: Using `getFirestore()` for compatibility
- **Clean Configuration**: No deprecated methods, future-proof setup

### 2. Persistence Initialization (`src/config/persistence.js`)
- **Separate Persistence Setup**: Isolated persistence initialization
- **One-time Initialization**: Prevents multiple initialization errors
- **Error Handling**: Comprehensive error handling for different scenarios
- **Multi-tab Support**: Configured with `forceOwnership: false`

### 3. App Integration (`src/App.jsx`)
- **Automatic Initialization**: Persistence starts when app loads
- **Non-blocking**: App continues to work even if persistence fails

### 4. Offline Utilities (`src/utils/offlineUtils.js`)
- **Network Status Detection**: Check if the app is online/offline
- **Network Listeners**: Listen for online/offline events
- **Manual Network Control**: Enable/disable Firestore network for testing
- **Storage Estimation**: Check IndexedDB storage usage
- **User-friendly Messages**: Get connection status messages with persistence awareness

### 5. React Hook (`src/hooks/useNetworkStatus.js`)
- **useNetworkStatus**: Custom hook to track network status in components
- **Real-time Updates**: Automatically updates when network status changes
- **Connection Messages**: Provides user-friendly status messages

### 6. Network Status Component (`src/components/NetworkStatus/`)
- **Visual Indicator**: Shows current connection status in the UI
- **Responsive Design**: Adapts to different screen sizes
- **Auto-hide**: Only shows when offline (configurable)

## How It Works

### Automatic Caching
- All Firestore queries are automatically cached locally
- Data remains available when offline
- Changes made offline are queued and synced when back online

### Multi-tab Behavior
- First tab to load gets full persistence
- Additional tabs get limited persistence
- All tabs can read cached data

### Error Scenarios Handled
1. **Multiple Tabs**: Graceful degradation with warning message
2. **Unsupported Browser**: Falls back to memory-only cache
3. **Storage Full**: Automatic cache management

## Usage Examples

### Using the Network Status Hook
```jsx
import { useNetworkStatus } from '../hooks/useNetworkStatus';

function MyComponent() {
  const { isOnline, isOffline, connectionMessage } = useNetworkStatus();
  
  return (
    <div>
      {isOffline && <div>You're offline - showing cached data</div>}
      <p>Status: {connectionMessage}</p>
    </div>
  );
}
```

### Manual Network Control (for testing)
```jsx
import { disableFirestoreNetwork, enableFirestoreNetwork } from '../utils/offlineUtils';

// Test offline mode
await disableFirestoreNetwork();

// Re-enable network
await enableFirestoreNetwork();
```

### Adding Network Status to Components
```jsx
import NetworkStatus from '../components/NetworkStatus';

function MyPage() {
  return (
    <div>
      <NetworkStatus showWhenOnline={true} />
      {/* Your page content */}
    </div>
  );
}
```

## Testing Offline Functionality

### Method 1: Browser DevTools
1. Open Chrome DevTools (F12)
2. Go to Network tab
3. Check "Offline" checkbox
4. Refresh the page and test functionality

### Method 2: Manual Network Control
```javascript
// In browser console
import { disableFirestoreNetwork } from './src/utils/offlineUtils.js';
disableFirestoreNetwork();
```

### Method 3: Disconnect Internet
- Physically disconnect internet
- Test app functionality
- Reconnect and verify sync

## What Data is Cached

### Automatically Cached
- All Firestore query results
- Authentication state
- User profile data
- Orders, products, categories, etc.

### Not Cached
- File uploads (Firebase Storage)
- Real-time listeners (work with cached data when offline)
- External API calls

## Storage Limits

### IndexedDB Limits
- **Chrome**: ~60% of available disk space
- **Firefox**: ~50% of available disk space
- **Safari**: ~1GB per origin

### Monitoring Storage
```javascript
import { getStorageEstimate } from '../utils/offlineUtils';

const storage = await getStorageEstimate();
console.log(`Using ${storage.usagePercentage}% of available storage`);
```

## Best Practices

### 1. Handle Offline States
- Show appropriate UI when offline
- Indicate when data might be stale
- Provide feedback for queued operations

### 2. Optimize Queries
- Use `limit()` to reduce cache size
- Implement pagination for large datasets
- Clean up unused listeners

### 3. User Communication
- Show network status indicator
- Explain offline capabilities to users
- Provide clear error messages

### 4. Testing
- Test offline scenarios regularly
- Verify data sync after reconnection
- Test with slow/intermittent connections

## Troubleshooting

### Common Issues

1. **"Multiple tabs" warning**
   - Expected behavior when multiple tabs are open
   - App still works, just with limited persistence

2. **Storage quota exceeded**
   - Clear browser data or increase quota
   - Implement data cleanup strategies

3. **Sync conflicts**
   - Firestore handles most conflicts automatically
   - Implement custom conflict resolution if needed

### Debug Information
Check browser console for persistence status:
- ✅ "IndexedDB persistence enabled successfully"
- ⚠️ "Multiple tabs open, persistence can only be enabled in one tab"
- ❌ "Browser does not support persistence features"

## Performance Impact

### Benefits
- Faster app loading (cached data)
- Works offline
- Reduced server requests
- Better user experience

### Considerations
- Increased storage usage
- Initial setup overhead
- Memory usage for cache

## Browser Support

### Full Support
- Chrome 58+
- Firefox 52+
- Safari 10.1+
- Edge 79+

### Limited Support
- Older browsers fall back to memory-only cache
- Still functional, just no offline persistence

## Security Notes

- Cached data is stored locally on user's device
- Data is encrypted in transit but not at rest in IndexedDB
- Consider data sensitivity when caching
- Implement proper authentication checks

## Future Enhancements

### Possible Improvements
1. **Smart Sync**: Prioritize important data for sync
2. **Background Sync**: Use Service Workers for background updates
3. **Conflict Resolution**: Custom UI for handling sync conflicts
4. **Data Cleanup**: Automatic cleanup of old cached data
5. **Offline Analytics**: Track offline usage patterns