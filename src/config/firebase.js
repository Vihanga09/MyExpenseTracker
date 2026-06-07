// src/config/firebase.js
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Your live Firebase configuration credentials
const firebaseConfig = {
  apiKey: "AIzaSyA-5_3oAZqIXDfQa_DgV3RlTYOn_9iQIGM",
  authDomain: "myexpensetrackerapp-b4c19.firebaseapp.com",
  projectId: "myexpensetrackerapp-b4c19",
  storageBucket: "myexpensetrackerapp-b4c19.firebasestorage.app",
  messagingSenderId: "815721703938",
  appId: "1:815721703938:web:6f967180cd4affe5acd51b"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);