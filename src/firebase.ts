import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCbOWsz8-ccN_dA-AzPTxFO7dNesMYtDEU",
  authDomain: "photo-portfolio-6b303.firebaseapp.com",
  projectId: "photo-portfolio-6b303",
  storageBucket: "photo-portfolio-6b303.firebasestorage.app",
  messagingSenderId: "726496473415",
  appId: "1:726496473415:web:0ff081d5b1e24a4bc89c62",
  measurementId: "G-M28X302GWR"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const db = getFirestore(app);
