import * as MediaLibrary from "expo-media-library";
import { useState } from "react";

// Alternative permission helper that's more specific
export const usePhotoPermissions = () => {
  const [permissionResponse, setPermissionResponse] =
    useState<MediaLibrary.PermissionResponse | null>(null);

  const requestPermissions = async () => {
    try {
      // First check current permissions
      const current = await MediaLibrary.getPermissionsAsync();
      console.log("Current permissions:", current);

      if (current.status !== "granted") {
        // Request only read permissions for photos
        const result = await MediaLibrary.requestPermissionsAsync(false); // false = read only
        setPermissionResponse(result);
        return result;
      }

      setPermissionResponse(current);
      return current;
    } catch (error) {
      console.error("Permission request failed:", error);
      throw error;
    }
  };

  return {
    permissionResponse,
    requestPermissions,
  };
};

export default usePhotoPermissions;
