import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { auth } from "@/src/config/firebase";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signOut,
  User,
} from "firebase/auth";
import { syncOnLogin } from "@/services/dataMigration";

// Configuration Google Sign-In
GoogleSignin.configure({
  webClientId:
    "625574981121-kj4udftu7i7b76nlvnge1hmu74a4bke9.apps.googleusercontent.com",
  offlineAccess: true,
});

export const authService = {
  /**
   * Observer l'état de connexion
   */
  onAuthStateChanged(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, callback);
  },

  /**
   * Connexion avec Google
   */
  async login() {
    try {
      // Vérifie que Google Play Services est disponible
      await GoogleSignin.hasPlayServices();

      // Lance la connexion Google
      const response = await GoogleSignin.signIn();

      if (!response.data?.idToken) {
        throw new Error("Impossible de récupérer le token Google.");
      }

      const credential = GoogleAuthProvider.credential(
        response.data.idToken
      );

      const userCredential = await signInWithCredential(
        auth,
        credential
      );

      // Transfère les favoris / cultes / notes créés hors connexion vers le cloud,
      // pour que rien ne soit perdu lors de la toute première connexion.
      // Lancé sans "await" : on ne bloque plus la navigation post-connexion
      // là-dessus, ce qui raccourcit le délai avant router.replace("/")
      // côté LoginScreen et réduit le flash de retour sur /login.
      syncOnLogin(userCredential.user.uid).catch((migrationError) => {
        console.error("Erreur synchronisation à la connexion :", migrationError);
      });

      return userCredential.user;
    } catch (error) {
      console.error("Erreur Google Sign-In :", error);
      throw error;
    }
  },

  /**
   * Déconnexion
   */
  async logout() {
    await GoogleSignin.signOut();
    await signOut(auth);
  },

  /**
   * Utilisateur courant
   */
  getCurrentUser() {
    return auth.currentUser;
  },
};