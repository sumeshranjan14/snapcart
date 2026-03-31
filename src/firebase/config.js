import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCQzmIl5LLJUo_PZB6-mXKLYuJlieiPvKM",
  authDomain: "snapcart-a9d1b.firebaseapp.com",
  projectId: "snapcart-a9d1b",
  storageBucket: "snapcart-a9d1b.firebasestorage.app",
  messagingSenderId: "616451042605",
  appId: "1:616451042605:web:7b10f61e77c2542b5b37a4",
  measurementId: "G-BTZCN3RVN0"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);