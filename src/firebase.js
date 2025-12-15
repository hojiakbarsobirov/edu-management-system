import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
    apiKey: "AIzaSyAPYwwrc6q67IzIfsWJbcXRDUI7eXhRgIk",
    authDomain: "dashboard-1df55.firebaseapp.com",
    projectId: "dashboard-1df55",
    storageBucket: "dashboard-1df55.firebasestorage.app",
    messagingSenderId: "571700209976",
    appId: "1:571700209976:web:4e7c5d0b87a9099d1379cd",
    measurementId: "G-Z4L0S2F0Z1"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app); 
export const db = getFirestore(app);
export const analytics = getAnalytics(app);