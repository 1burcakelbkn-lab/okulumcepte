// Firebase Config Placeholder
// Bu dosya ilerleyen aşamalarda Firebase Konsolundan alınacak bilgilerle doldurulacaktır.

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase (Yorum satırı yapıldı, config girildiğinde açılacak)
// const app = initializeApp(firebaseConfig);
// export const db = getFirestore(app);
// export const auth = getAuth(app);

// Geçici olarak mock veri katmanı
export const db = null;
export const auth = null;
