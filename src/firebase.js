// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA2VnTwpaHcyIw9PicnwMgW1_TnlT8pUHs",
  authDomain: "food-delivery-chatbo.firebaseapp.com",
  projectId: "food-delivery-chatbo",
  storageBucket: "food-delivery-chatbo.firebasestorage.app",
  messagingSenderId: "533826808007",
  appId: "1:533826808007:web:1769df349c6a87d8ccf6e2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export default app;
