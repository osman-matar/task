// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: 'AIzaSyDbO6ViBpOF6ioDOEkHrn5C7YQI7pZIW5c',
  authDomain: 'task-master-7f76f.firebaseapp.com',
  projectId: 'task-master-7f76f',
  storageBucket: 'task-master-7f76f.firebasestorage.app',
  messagingSenderId: '1080535618235',
  appId: '1:1080535618235:web:ac8f16ca768e8caffc4f9e',
  measurementId: 'G-1P32L8YKGS',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
Y;
