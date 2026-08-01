import { initializeApp } from "firebase/app";
import { initializeFirestore, persistentLocalCache, getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "AIzaSyCQzmIl5LLJUo_PZB6-mXKLYuJlieiPvKM",
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || "snapcart-a9d1b.firebaseapp.com",
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || "snapcart-a9d1b",
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || "snapcart-a9d1b.firebasestorage.app",
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "616451042605",
  appId: process.env.REACT_APP_FIREBASE_APP_ID || "1:616451042605:web:7b10f61e77c2542b5b37a4",
  measurementId: process.env.REACT_APP_FIREBASE_MEASUREMENT_ID || "G-BTZCN3RVN0"
};

const app = initializeApp(firebaseConfig);

// Initialize Firestore with offline persistence enabled for seamless in-store mobile operation
let dbInstance;
try {
  dbInstance = initializeFirestore(app, {
    localCache: persistentLocalCache()
  });
} catch (e) {
  dbInstance = getFirestore(app);
}

export const db = dbInstance;
export const auth = getAuth(app);