import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore/lite';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyCdj1dwm2s-RGQNGW3A-9xjTPHR7RbiEJ4",
  authDomain: "gymapp-b83a8.firebaseapp.com",
  projectId: "gymapp-b83a8",
  storageBucket: "gymapp-b83a8.firebasestorage.app",
  messagingSenderId: "501479631081",
  appId: "1:501479631081:web:c16493841bd22f99b8e878"
};

const app = initializeApp(firebaseConfig);
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
export const db = getFirestore(app);
