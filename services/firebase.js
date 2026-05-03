import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCzI45broZDOaRh8SDYanYlPoeIF3gnixU",
  authDomain: "okulumcepte-f6925.firebaseapp.com",
  projectId: "okulumcepte-f6925",
  storageBucket: "okulumcepte-f6925.firebasestorage.app",
  messagingSenderId: "297910245891",
  appId: "1:297910245891:web:08fd62a4f65f731a368c36",
  measurementId: "G-N5Y7SP29NW"
};

// Birden fazla initialize olmayı önle (hot reload için)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const db = getFirestore(app);
