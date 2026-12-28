import { getApp, getApps, initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_APIKEY,
  authDomain: "natraj-da3d9.firebaseapp.com",
  databaseURL: "https://natraj-da3d9-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "natraj-da3d9",
  storageBucket: "natraj-da3d9.appspot.com",
  messagingSenderId: "1066560872846",
  appId: "1:1066560872846:web:57a8789f4b38ebf85244df",
  measurementId: "G-1WYY49B3FQ"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app);