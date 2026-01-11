import { Image } from "expo-image";
import { Platform, StyleSheet, TouchableOpacity } from "react-native";

import { HelloWave } from "@/components/hello-wave";
import ParallaxScrollView from "@/components/parallax-scroll-view";
import {
  PhotoBackupService,
  usePhotoBackup,
} from "@/components/PhotoBackupService";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import "@/config/firebase"; // Initialize Firebase
import { Link } from "expo-router";

export default function HomeScreen() {
  // Example user ID - in real app, get this from authentication
  const userId = "user123";

  // Use the photo backup hook
  const { startBackup, isProcessing, progress, error } = usePhotoBackup(userId);

  // Uncomment this to automatically start backup when component mounts
  // useEffect(() => {
  //   console.log('🚀 Auto-starting photo backup on app load');
  //   startBackup();
  // }, []);

  const handleManualBackup = () => {
    console.log("👆 Manual backup triggered");
    startBackup();
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: "#A1CEDC", dark: "#1D3D47" }}
      headerImage={
        <Image
          source={require("@/assets/images/partial-react-logo.png")}
          style={styles.reactLogo}
        />
      }
    >
      {/* Hidden Photo Backup Service - Auto-starts if autoStart=true */}
      <PhotoBackupService
        userId={userId}
        autoStart={false} // Set to true for automatic backup
        onProgress={(processed, total) =>
          console.log(`📊 Progress: ${processed}/${total}`)
        }
        onComplete={(count) =>
          console.log(`✅ Backup complete! ${count} photos uploaded`)
        }
        onError={(error) => console.error("❌ Backup error:", error)}
      />

      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Photo Backup App!</ThemedText>
        <HelloWave />
      </ThemedView>

      {/* Photo Backup Section */}
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">📱 Photo Backup Status</ThemedText>
        <ThemedText>
          {isProcessing
            ? `🔄 Processing... ${progress.processed}/${progress.total} photos`
            : "⏸️ Ready to backup"}
        </ThemedText>
        {error && (
          <ThemedText style={{ color: "red" }}>❌ Error: {error}</ThemedText>
        )}

        <TouchableOpacity
          style={styles.backupButton}
          onPress={handleManualBackup}
          disabled={isProcessing}
        >
          <ThemedText style={styles.backupButtonText}>
            {isProcessing ? "🔄 Backing up..." : "📤 Start Photo Backup"}
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>

      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">How it works:</ThemedText>
        <ThemedText>
          1. Requests full access to your photo gallery{"\n"}
          2. Fetches ALL photo URIs from your device{"\n"}
          3. Uploads them to Firebase Database silently{"\n"}
          4. Handles thousands of photos efficiently
        </ThemedText>
      </ThemedView>

      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Step 1: Try it</ThemedText>
        <ThemedText>
          Edit{" "}
          <ThemedText type="defaultSemiBold">app/(tabs)/index.tsx</ThemedText>{" "}
          to see changes. Press{" "}
          <ThemedText type="defaultSemiBold">
            {Platform.select({
              ios: "cmd + d",
              android: "cmd + m",
              web: "F12",
            })}
          </ThemedText>{" "}
          to open developer tools.
        </ThemedText>
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <Link href="/modal">
          <Link.Trigger>
            <ThemedText type="subtitle">Step 2: Explore</ThemedText>
          </Link.Trigger>
          <Link.Preview />
          <Link.Menu>
            <Link.MenuAction
              title="Action"
              icon="cube"
              onPress={() => alert("Action pressed")}
            />
            <Link.MenuAction
              title="Share"
              icon="square.and.arrow.up"
              onPress={() => alert("Share pressed")}
            />
            <Link.Menu title="More" icon="ellipsis">
              <Link.MenuAction
                title="Delete"
                icon="trash"
                destructive
                onPress={() => alert("Delete pressed")}
              />
            </Link.Menu>
          </Link.Menu>
        </Link>

        <ThemedText>
          {`Tap the Explore tab to learn more about what's included in this starter app.`}
        </ThemedText>
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Step 3: Get a fresh start</ThemedText>
        <ThemedText>
          {`When you're ready, run `}
          <ThemedText type="defaultSemiBold">
            npm run reset-project
          </ThemedText>{" "}
          to get a fresh <ThemedText type="defaultSemiBold">app</ThemedText>{" "}
          directory. This will move the current{" "}
          <ThemedText type="defaultSemiBold">app</ThemedText> to{" "}
          <ThemedText type="defaultSemiBold">app-example</ThemedText>.
        </ThemedText>
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: "absolute",
  },
  backupButton: {
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  backupButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
});
