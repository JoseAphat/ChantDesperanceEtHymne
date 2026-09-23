import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
} from "firebase/firestore";
import { db } from "@/src/config/firebase";

/**
 * Aide générique pour synchroniser des données par utilisateur dans Firestore.
 * Structure utilisée :
 *   users/{uid}/{collectionName}/{docId}          -> sous-collections (favoris, cultes)
 *   users/{uid}/appData/{docId}                   -> document unique (ex: notes)
 */

// ---------- Sous-collections (ex: favoris, cultes) ----------

export const getUserCollection = async <T = any>(
  uid: string,
  collectionName: string
): Promise<T[]> => {
  const snap = await getDocs(collection(db, "users", uid, collectionName));
  return snap.docs.map((d) => d.data() as T);
};

export const setUserDoc = async (
  uid: string,
  collectionName: string,
  docId: string,
  data: any
): Promise<void> => {
  await setDoc(doc(db, "users", uid, collectionName, docId), data);
};

export const deleteUserDoc = async (
  uid: string,
  collectionName: string,
  docId: string
): Promise<void> => {
  await deleteDoc(doc(db, "users", uid, collectionName, docId));
};

// ---------- Document unique par utilisateur (ex: notes) ----------

export const getUserSingleDoc = async <T = any>(
  uid: string,
  docId: string
): Promise<T | null> => {
  const snap = await getDoc(doc(db, "users", uid, "appData", docId));
  return snap.exists() ? (snap.data() as T) : null;
};

export const setUserSingleDoc = async (
  uid: string,
  docId: string,
  data: any
): Promise<void> => {
  await setDoc(doc(db, "users", uid, "appData", docId), data);
};
