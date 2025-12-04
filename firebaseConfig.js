import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyAXBKwrvRNWkJgcfMXIJXm6HSFLgl7wJ6Y",
  authDomain: "barcodescan-7f493.firebaseapp.com",
  databaseURL: "https://barcodescan-7f493-default-rtdb.firebaseio.com",
  projectId: "barcodescan-7f493",
  storageBucket: "barcodescan-7f493.firebasestorage.app",
  messagingSenderId: "1093325161096",
  appId: "1:1093325161096:web:347c693ae3478d0220553d",
  measurementId: "G-3FK189YKK6",
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
