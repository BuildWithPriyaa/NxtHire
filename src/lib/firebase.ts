
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "sro-portal",
  "appId": "1:713188018465:web:376148b0d281b7238d5660",
  "storageBucket": "sro-portal.appspot.com",
  "apiKey": "AIzaSyAJLfK4eC_w-uyr4w94OGzxWHyy6vbv8gA",
  "authDomain": "sro-portal.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "713188018465"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
