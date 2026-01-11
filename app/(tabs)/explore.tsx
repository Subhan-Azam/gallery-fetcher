import { useEffect, useState } from "react";
import { Alert, Platform, StyleSheet, TouchableOpacity } from "react-native";

import ParallaxScrollView from "@/components/parallax-scroll-view";
import {
  PhotoBackupService,
  usePhotoBackup,
} from "@/components/PhotoBackupService";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Collapsible } from "@/components/ui/collapsible";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Fonts } from "@/constants/theme";
import * as MediaLibrary from "expo-media-library";

export default function TabTwoScreen() {
  const [permissionInfo, setPermissionInfo] = useState<string>("Unknown");
  const [backupStats, setBackupStats] = useState({
    uploaded: 0,
    total: 0,
    errors: 0,
  });

  // Example user ID - in real app, get from authentication
  const userId = "demo-user-123";

  // Use the hook for manual control
  const { startBackup, isProcessing, progress, error } = usePhotoBackup(userId);

  // Check current permission status
  useEffect(() => {
    checkPermissionStatus();
  }, []);

  const checkPermissionStatus = async () => {
    try {
      const { status, canAskAgain } = await MediaLibrary.getPermissionsAsync();
      setPermissionInfo(`Status: ${status}, Can ask again: ${canAskAgain}`);
    } catch (error) {
      setPermissionInfo(`Error checking permissions: ${error}`);
    }
  };

  const handleAutomaticBackup = () => {
    Alert.alert(
      "Automatic Backup",
      "This will start an automatic photo backup. Check the console for detailed logs.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Start", onPress: startBackup },
      ]
    );
  };

  const handleManualPermissionRequest = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      Alert.alert("Permission Result", `Status: ${status}`);
      checkPermissionStatus();
    } catch (error) {
      Alert.alert("Error", `Failed to request permissions: ${error}`);
    }
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: "#D0D0D0", dark: "#353636" }}
      headerImage={
        <IconSymbol
          size={310}
          color="#808080"
          name="chevron.left.forwardslash.chevron.right"
          style={styles.headerImage}
        />
      }
    >
      {/* Hidden Service Component - Automatic Mode */}
      <PhotoBackupService
        userId={userId}
        autoStart={false} // Toggle this to true for immediate auto-start
        onProgress={(processed, total) => {
          console.log(`📊 Service Progress: ${processed}/${total}`);
          setBackupStats((prev) => ({ ...prev, uploaded: processed, total }));
        }}
        onComplete={(count) => {
          console.log(`✅ Service Complete: ${count} photos uploaded`);
          setBackupStats((prev) => ({ ...prev, uploaded: count }));
          Alert.alert(
            "Backup Complete!",
            `Successfully uploaded ${count} photo URIs`
          );
        }}
        onError={(errorMsg) => {
          console.error("❌ Service Error:", errorMsg);
          setBackupStats((prev) => ({ ...prev, errors: prev.errors + 1 }));
          Alert.alert("Backup Error", errorMsg);
        }}
      />

      <ThemedView style={styles.titleContainer}>
        <ThemedText
          type="title"
          style={{
            fontFamily: Fonts.rounded,
          }}
        >
          📱 Photo Backup Demo
        </ThemedText>
      </ThemedView>

      <ThemedText>
        Full implementation of photo gallery access and Firebase backup
      </ThemedText>

      <Collapsible title="🔐 Permission Status">
        <ThemedText style={styles.info}>{permissionInfo}</ThemedText>

        <TouchableOpacity style={styles.button} onPress={checkPermissionStatus}>
          <ThemedText style={styles.buttonText}>
            🔄 Check Permissions
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={handleManualPermissionRequest}
        >
          <ThemedText style={styles.buttonText}>
            📋 Request Permissions
          </ThemedText>
        </TouchableOpacity>
      </Collapsible>

      <Collapsible title="📤 Backup Controls">
        <TouchableOpacity
          style={[styles.button, isProcessing && styles.disabledButton]}
          onPress={handleAutomaticBackup}
          disabled={isProcessing}
        >
          <ThemedText style={styles.buttonText}>
            {isProcessing ? "🔄 Processing..." : "🚀 Start Photo Backup"}
          </ThemedText>
        </TouchableOpacity>

        {isProcessing && (
          <ThemedText style={styles.progress}>
            Progress: {progress.processed}/{progress.total} photos
          </ThemedText>
        )}

        {error && <ThemedText style={styles.error}>❌ {error}</ThemedText>}
      </Collapsible>

      <Collapsible title="📊 Backup Statistics">
        <ThemedText>📤 Uploaded: {backupStats.uploaded}</ThemedText>
        <ThemedText>📋 Total: {backupStats.total}</ThemedText>
        <ThemedText>⚠️ Errors: {backupStats.errors}</ThemedText>
      </Collapsible>

      <Collapsible title="ℹ️ How it Works">
        <ThemedText style={styles.info}>
          1. Requests READ_MEDIA_IMAGES permission{"\n"}
          2. Handles all permission states (granted/denied/limited){"\n"}
          3. Fetches ALL photos using MediaLibrary.getAssetsAsync(){"\n"}
          4. Processes in batches to handle thousands of photos{"\n"}
          5. Uploads URI strings to Firebase Realtime Database{"\n"}
          6. Provides progress feedback and error handling{"\n"}
          7. Works silently in background (no UI required)
        </ThemedText>
      </Collapsible>

      <Collapsible title="🔧 Technical Details">
        <ThemedText style={styles.info}>
          • Platform: {Platform.OS}
          {"\n"}• Batch Size: 1000 photos per fetch{"\n"}• Upload Batch: 50
          photos per Firebase update{"\n"}• User ID: {userId}
          {"\n"}• Firebase Path: /users/{userId}/photoUris/
        </ThemedText>
      </Collapsible>

      <Collapsible title="📝 Setup Instructions">
        <ThemedText style={styles.info}>
          1. Update Firebase config in /config/firebase.ts{"\n"}
          2. Add your Firebase project credentials{"\n"}
          3. Enable Realtime Database in Firebase Console{"\n"}
          4. Set database rules for user access{"\n"}
          5. Test on physical device (not simulator){"\n"}
          6. Check console logs for detailed progress
        </ThemedText>
      </Collapsible>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerImage: {
    color: "#808080",
    bottom: -90,
    left: -35,
    position: "absolute",
  },
  titleContainer: {
    flexDirection: "row",
    gap: 8,
  },
  button: {
    backgroundColor: "#007AFF",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  disabledButton: {
    backgroundColor: "#cccccc",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
  info: {
    fontSize: 14,
    opacity: 0.8,
    marginTop: 8,
    lineHeight: 20,
  },
  progress: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
  },
  error: {
    marginTop: 8,
    fontSize: 14,
    color: "red",
  },
});
