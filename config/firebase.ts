import { getApps, initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

// Firebase configuration
const firebaseConfig = {
  // Add your Firebase config here
  // You can get this from your Firebase Console > Project Settings > General > Your apps > Firebase SDK snippet
  apiKey: "AIzaSyDnRQnEIfpIYgKKrlEU1H_lCPd61xUNMgE",
  authDomain: "photo-fetch-11173.firebaseapp.com",
  databaseURL: "https://photo-fetch-11173-default-rtdb.firebaseio.com/", // Add this for Realtime Database
  projectId: "photo-fetch-11173",
  storageBucket: "photo-fetch-11173.firebasestorage.app",
  messagingSenderId: "345449944662",
  appId: "1:345449944662:web:79ff1c3a0864cabebd0df7",
};

// Initialize Firebase if not already initialized
let app;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

// Export database reference for easy use
export const db = getDatabase(app);

export default app;
