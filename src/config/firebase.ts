import { initializeApp } from "firebase/app";
// @ts-ignore - getReactNativePersistence existe bien à l'exécution dans le
// bundle React Native de firebase/auth, mais n'est pas encore déclaré dans
// les types TypeScript officiels (bug connu côté Firebase, sans impact réel).
import { getReactNativePersistence, initializeAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyBBOoTn7x6SFiXZH5_-1HWgqxBf-2-VcIk",
  authDomain: "chantdesperance-e18b6.firebaseapp.com",
  projectId: "chantdesperance-e18b6",
  storageBucket: "chantdesperance-e18b6.firebasestorage.app",
  messagingSenderId: "625574981121",
  appId: "1:625574981121:web:ec9c865424e319b0385a00"
};

const app = initializeApp(firebaseConfig);

// initializeAuth avec persistance AsyncStorage : la session reste active
// entre les fermetures de l'app (sinon l'utilisateur devrait se reconnecter
// à chaque lancement, ce qui casse la synchronisation multi-appareils).
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});

export const db = getFirestore(app);
