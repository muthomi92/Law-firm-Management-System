// src/firebase.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your Firebase configuration object (from Firebase Console → Project Settings → Your apps → SDK setup)
const firebaseConfig = {
  apiKey: "AIzaSyCnOnqsr60d7bSHu-Ago14ab_BF8tav0",
  authDomain: "law-firm-1fc7c.firebaseapp.com",
  projectId: "law-firm-1fc7c",
  storageBucket: "law-firm-1fc7c.appspot.com",
  messagingSenderId: "41011680605",
  appId: "1:41011680605:web:e60cf9affdd3030ef0f1c"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export the services you'll use
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Optional: export app if needed elsewhere
export { app };