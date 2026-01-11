# 📱 Photo Backup React Native App

A comprehensive React Native app built with Expo that demonstrates how to:

- Request full photo gallery access (READ_MEDIA_IMAGES)
- Fetch ALL photos from device gallery
- Upload photo URIs to Firebase Realtime Database
- Handle large photo collections efficiently
- Manage permissions and error states

## 🚀 Features

### Photo Access

- ✅ Requests full photo gallery permissions with clear messaging
- ✅ Handles all permission states: granted, denied, limited, never_ask_again
- ✅ Platform-specific handling for Android/iOS differences
- ✅ Clear permission request messages

### Photo Processing

- ✅ Fetches ALL photos using `MediaLibrary.getAssetsAsync()`
- ✅ Efficient batching (1000 photos per fetch)
- ✅ Pagination with end cursor support
- ✅ Handles thousands of photos without memory issues
- ✅ Gets photo URIs as strings (content:// or file://)

### Firebase Integration

- ✅ Uploads photo URIs to Firebase Realtime Database
- ✅ Structured data: `/users/{userId}/photoUris/`
- ✅ Each entry: `{ id, uri, timestamp }`
- ✅ Batch uploads (50 photos per Firebase update)
- ✅ Deduplication using photo IDs as keys

### User Experience

- ✅ Silent background operation (no UI required)
- ✅ Progress callbacks and error handling
- ✅ Console logging for debugging
- ✅ Works via useEffect or manual trigger
- ✅ Hook-based API for easy integration

## 🛠️ Setup Instructions

### 1. Install Dependencies

```bash
npm install expo-media-library @react-native-firebase/app @react-native-firebase/database
```

### 2. Configure Firebase

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com)
2. Enable Realtime Database
3. Update `config/firebase.ts` with your credentials:

```typescript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  databaseURL: "https://your-project-default-rtdb.firebaseio.com/",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id",
};
```

### 3. Set Database Rules

Use the rules in `firebase-rules.json` or set up your own access controls.

### 4. Test on Physical Device

⚠️ **Important**: Test on physical device, not simulator, as photo gallery access requires actual device storage.

## 📱 Usage Examples

### Automatic Backup (Silent)

```typescript
import { PhotoBackupService } from "@/components/PhotoBackupService";

// Starts automatically when component mounts
<PhotoBackupService
  userId="user123"
  autoStart={true}
  onComplete={(count) => console.log(`Uploaded ${count} photos`)}
  onError={(error) => console.error("Backup failed:", error)}
/>;
```

### Manual Backup (Hook)

```typescript
import { usePhotoBackup } from "@/components/PhotoBackupService";

function MyComponent() {
  const { startBackup, isProcessing, progress, error } =
    usePhotoBackup("user123");

  return (
    <TouchableOpacity onPress={startBackup} disabled={isProcessing}>
      <Text>{isProcessing ? "Processing..." : "Start Backup"}</Text>
    </TouchableOpacity>
  );
}
```

### Permission Handling

```typescript
import * as MediaLibrary from "expo-media-library";

const { status } = await MediaLibrary.requestPermissionsAsync();
// Handles: granted, denied, limited, never_ask_again
```

## 🔧 Technical Details

### Batch Processing

- **Fetch Batch Size**: 1000 photos per `getAssetsAsync()` call
- **Upload Batch Size**: 50 photos per Firebase `update()`
- **Maximum Photos**: 50,000 (safety limit)
- **Memory Management**: Processes in chunks to avoid memory issues

### Platform Differences

- **Android**: Uses `READ_MEDIA_IMAGES` permission
- **iOS**: Uses `NSPhotoLibraryUsageDescription`
- **URI Formats**:
  - Android: `content://media/external/images/media/12345`
  - iOS: `file:///var/mobile/Media/DCIM/photo.jpg`

### Firebase Structure

```json
{
  "users": {
    "user123": {
      "photoUris": {
        "photo_id_1": {
          "id": "photo_id_1",
          "uri": "content://media/external/images/media/12345",
          "timestamp": 1641234567890
        }
      }
    }
  }
}
```

## 🎯 Key Components

### PhotoBackupService.tsx

- Main service component with automatic and manual modes
- Comprehensive permission handling
- Efficient batch processing
- Firebase integration
- Progress tracking and error handling

### usePhotoBackup Hook

- React hook for easy integration
- Returns: `{ startBackup, isProcessing, progress, error }`
- Perfect for manual trigger scenarios

### Firebase Config

- Centralized Firebase configuration
- Easy to update with your project credentials
- Includes database reference exports

## 📊 Performance

- ✅ Handles 10,000+ photos efficiently
- ✅ Memory-conscious batch processing
- ✅ Non-blocking UI operations
- ✅ Optimized Firebase writes
- ✅ Progress tracking for large collections

## 🐛 Debugging

### Console Logs

The app provides detailed console logs:

- 🔍 Permission requests
- 📥 Photo fetching progress
- 📤 Firebase upload status
- ✅ Completion confirmations
- ❌ Error details

### Common Issues

1. **Permission Denied**: Check device settings → Privacy → Photos
2. **Firebase Errors**: Verify configuration and database rules
3. **No Photos Found**: Test on device with actual photos
4. **Memory Issues**: Reduce batch sizes if needed

## 🚀 Quick Start

1. Clone the repo
2. Run `npm install`
3. Configure Firebase credentials
4. Run `expo start`
5. Test on physical device
6. Check console for detailed logs
7. Verify data in Firebase Console

## 📄 License

MIT License - feel free to use in your projects!
