// src/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBGr0aDHwH1Q-QUbzq3vCf6nyvf_ypdAHw",
  authDomain: "attendance-app-5ca7d.firebaseapp.com",
  projectId: "attendance-app-5ca7d",
  storageBucket: "attendance-app-5ca7d.firebasestorage.app",
  messagingSenderId: "91187015734",
  appId: "1:91187015734:web:33d78b06548eae6ad36897"
};
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
