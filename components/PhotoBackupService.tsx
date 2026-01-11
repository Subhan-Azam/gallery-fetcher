import { db } from "@/config/firebase";
import * as MediaLibrary from "expo-media-library";
import { ref, set, update } from "firebase/database";
import React, { useEffect, useState } from "react";
import { Alert } from "react-native";

interface PhotoUri {
  id: string;
  uri: string;
  timestamp: number;
}

interface PhotoBackupServiceProps {
  userId: string;
  autoStart?: boolean;
  onProgress?: (processed: number, total: number) => void;
  onComplete?: (totalUploaded: number) => void;
  onError?: (error: string) => void;
}

export const PhotoBackupService: React.FC<PhotoBackupServiceProps> = ({
  userId,
  autoStart = false,
  onProgress,
  onComplete,
  onError,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<string>("unknown");

  useEffect(() => {
    if (autoStart) {
      requestPermissionAndBackup();
    }
  }, [autoStart]);

  const requestPermissionAndBackup = async () => {
    try {
      console.log("🔍 Requesting photo library permissions...");

      // Request permissions with clear message - only photos, no audio
      const { status, canAskAgain } =
        await MediaLibrary.requestPermissionsAsync(false); // false = no write permissions
      setPermissionStatus(status);

      console.log(
        `📱 Permission status: ${status}, Can ask again: ${canAskAgain}`
      );

      switch (status) {
        case MediaLibrary.PermissionStatus.GRANTED:
          console.log("✅ Full access granted - starting photo backup");
          await startPhotoBackup();
          break;

        case MediaLibrary.PermissionStatus.DENIED:
          if (canAskAgain) {
            Alert.alert(
              "Photo Access Required",
              "This app needs full access to your photos to backup URIs. Please grant permission.",
              [
                { text: "Cancel", style: "cancel" },
                { text: "Grant Access", onPress: requestPermissionAndBackup },
              ]
            );
          } else {
            // Never ask again was selected
            Alert.alert(
              "Permission Required",
              "Photo access was permanently denied. Please enable it manually in device settings to use photo backup.",
              [{ text: "OK" }]
            );
            onError?.("Permission permanently denied");
          }
          break;

        case MediaLibrary.PermissionStatus.UNDETERMINED:
          // Permission not yet requested
          console.log("🔄 Permission undetermined, requesting again...");
          setTimeout(() => requestPermissionAndBackup(), 1000);
          break;

        default:
          console.log(`❌ Unknown permission status: ${status}`);
          // For any other status (including potential limited access), try to proceed
          console.log("⚠️ Attempting backup with current permission level...");
          await startPhotoBackup();
      }
    } catch (error) {
      console.error("🚨 Error requesting permissions:", error);
      onError?.(`Permission error: ${error}`);
    }
  };

  const startPhotoBackup = async () => {
    if (isProcessing) {
      console.log("⏳ Backup already in progress...");
      return;
    }

    setIsProcessing(true);
    console.log("🚀 Starting photo backup process...");

    try {
      let allAssets: MediaLibrary.Asset[] = [];
      let hasNextPage = true;
      let after: string | undefined = undefined;
      const batchSize = 1000; // Fetch 1000 photos at a time

      // Fetch all photos in batches
      while (hasNextPage) {
        console.log(`📥 Fetching batch... (after: ${after || "start"})`);

        const assetsPage = await MediaLibrary.getAssetsAsync({
          first: batchSize,
          mediaType: MediaLibrary.MediaType.photo,
          after: after,
          sortBy: [[MediaLibrary.SortBy.creationTime, false]], // Newest first
        });

        allAssets.push(...assetsPage.assets);
        hasNextPage = assetsPage.hasNextPage;
        after = assetsPage.endCursor;

        console.log(
          `📊 Fetched ${assetsPage.assets.length} photos. Total so far: ${allAssets.length}`
        );

        // Optional progress callback for fetching
        onProgress?.(allAssets.length, allAssets.length);

        // Break if we've fetched a reasonable maximum (prevent infinite loops)
        if (allAssets.length > 50000) {
          console.log("⚠️ Reached maximum fetch limit of 50,000 photos");
          break;
        }
      }

      console.log(`🎯 Total photos found: ${allAssets.length}`);

      if (allAssets.length === 0) {
        console.log("📱 No photos found in gallery");
        onComplete?.(0);
        setIsProcessing(false);
        return;
      }

      // Process and upload URIs to Firebase
      await uploadPhotosToFirebase(allAssets);
    } catch (error) {
      console.error("🚨 Error during photo backup:", error);
      onError?.(`Backup failed: ${error}`);
      setIsProcessing(false);
    }
  };

  const uploadPhotosToFirebase = async (assets: MediaLibrary.Asset[]) => {
    try {
      console.log(`🔄 Uploading ${assets.length} photo URIs to Firebase...`);

      const databaseRef = ref(db, `/users/${userId}/photoUris`);

      // Upload in smaller batches to avoid memory issues
      const uploadBatchSize = 50;
      let uploadedCount = 0;

      for (let i = 0; i < assets.length; i += uploadBatchSize) {
        const batch = assets.slice(i, i + uploadBatchSize);
        console.log(
          `📤 Uploading batch ${
            Math.floor(i / uploadBatchSize) + 1
          }/${Math.ceil(assets.length / uploadBatchSize)}`
        );

        // Prepare batch data
        const batchData: { [key: string]: PhotoUri } = {};

        for (const asset of batch) {
          const photoData: PhotoUri = {
            id: asset.id,
            uri: asset.uri, // This will be content:// or file:// URI
            timestamp: Date.now(),
          };

          // Use photo ID as Firebase key for easier deduplication
          batchData[asset.id] = photoData;
        }

        // Upload batch to Firebase
        await update(databaseRef, batchData);
        uploadedCount += batch.length;

        console.log(`✅ Uploaded ${uploadedCount}/${assets.length} photos`);
        onProgress?.(uploadedCount, assets.length);

        // Small delay to prevent overwhelming Firebase
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      console.log(
        `🎉 Photo backup completed! ${uploadedCount} URIs uploaded to Firebase`
      );
      onComplete?.(uploadedCount);
      setIsProcessing(false);
    } catch (error) {
      console.error("🚨 Error uploading to Firebase:", error);
      onError?.(`Firebase upload failed: ${error}`);
      setIsProcessing(false);
    }
  };

  // Helper method to manually start backup (for button press)
  const manualBackup = () => {
    requestPermissionAndBackup();
  };

  return null; // This is a service component with no UI
};

// Hook version for easier integration
export const usePhotoBackup = (userId: string) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState({ processed: 0, total: 0 });
  const [error, setError] = useState<string | null>(null);

  const startBackup = async () => {
    setIsProcessing(true);
    setError(null);

    try {
      console.log("🔍 Starting photo backup via hook...");

      const { status } = await MediaLibrary.requestPermissionsAsync(false); // false = read only, no write

      if (status === MediaLibrary.PermissionStatus.GRANTED) {
        let allAssets: MediaLibrary.Asset[] = [];
        let hasNextPage = true;
        let after: string | undefined = undefined;

        // Fetch all photos
        while (hasNextPage) {
          const assetsPage = await MediaLibrary.getAssetsAsync({
            first: 1000,
            mediaType: MediaLibrary.MediaType.photo,
            after: after,
          });

          allAssets.push(...assetsPage.assets);
          hasNextPage = assetsPage.hasNextPage;
          after = assetsPage.endCursor;

          setProgress({ processed: allAssets.length, total: allAssets.length });
        }

        // Upload to Firebase
        const databaseRef = ref(db, `/users/${userId}/photoUris`);
        const batchData: { [key: string]: PhotoUri } = {};

        for (const asset of allAssets) {
          batchData[asset.id] = {
            id: asset.id,
            uri: asset.uri,
            timestamp: Date.now(),
          };
        }

        await set(databaseRef, batchData);
        console.log(`✅ Successfully uploaded ${allAssets.length} photo URIs`);
      } else {
        setError("Photo permission not granted");
      }
    } catch (error) {
      console.error("Error in photo backup hook:", error);
      setError(`Backup failed: ${error}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    startBackup,
    isProcessing,
    progress,
    error,
  };
};

export default PhotoBackupService;
