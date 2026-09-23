import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  getUserCollection,
  getUserSingleDoc,
  setUserDoc,
  setUserSingleDoc,
} from "@/services/firestoreSync";

const FAVORITES_KEY = "@favorites_local";
const SERVICES_KEY = "@notes_services";
const NOTES_KEY = "@notes_sections";

/**
 * À appeler une seule fois, juste après une connexion Google réussie.
 * Objectif : ne jamais perdre les données créées hors connexion.
 * - Les favoris et cultes locaux qui n'existent pas encore dans le cloud sont envoyés.
 * - Les notes locales ne sont envoyées que si le cloud n'en a pas déjà (pour éviter d'écraser
 *   les notes d'un autre appareil déjà synchronisées).
 */
export const migrateLocalDataToCloud = async (uid: string): Promise<void> => {
  await Promise.all([
    migrateFavorites(uid),
    migrateServices(uid),
    migrateNotes(uid),
  ]);
};

/**
 * Rapatrie l'état complet du cloud vers le cache local, pour que les écrans
 * (favoris, cultes, notes) affichent des données à jour dès leur premier
 * affichage après connexion, sans attendre un appel réseau bloquant.
 */
export const pullCloudDataToLocal = async (uid: string): Promise<void> => {
  await Promise.all([
    pullFavorites(uid),
    pullServices(uid),
    pullNotes(uid),
  ]);
};

const pullFavorites = async (uid: string) => {
  try {
    const cloudFavorites = await getUserCollection(uid, "favorites");
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(cloudFavorites));
  } catch (error) {
    console.error("Erreur pré-chargement favoris :", error);
  }
};

const pullServices = async (uid: string) => {
  try {
    const cloudServices = await getUserCollection(uid, "services");
    await AsyncStorage.setItem(SERVICES_KEY, JSON.stringify(cloudServices));
  } catch (error) {
    console.error("Erreur pré-chargement cultes :", error);
  }
};

const pullNotes = async (uid: string) => {
  try {
    const cloudNotes = await getUserSingleDoc(uid, "notesSections");
    if (cloudNotes) {
      await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(cloudNotes));
    }
  } catch (error) {
    console.error("Erreur pré-chargement notes :", error);
  }
};

/**
 * À appeler juste après une connexion réussie : pousse d'abord les données
 * locales non encore synchronisées, puis rapatrie l'état complet du cloud
 * en local. Fait une seule fois par connexion (pas à chaque clic).
 */
export const syncOnLogin = async (uid: string): Promise<void> => {
  await migrateLocalDataToCloud(uid);
  await pullCloudDataToLocal(uid);
};

const migrateFavorites = async (uid: string) => {
  try {
    const raw = await AsyncStorage.getItem(FAVORITES_KEY);
    const localFavorites = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(localFavorites) || localFavorites.length === 0) return;

    const cloudFavorites = await getUserCollection<{ id: string | number }>(
      uid,
      "favorites"
    );
    const cloudIds = new Set(cloudFavorites.map((f) => String(f.id)));

    await Promise.all(
      localFavorites
        .filter((fav: any) => !cloudIds.has(String(fav.id)))
        .map((fav: any) => setUserDoc(uid, "favorites", String(fav.id), fav))
    );
  } catch (error) {
    console.error("Erreur migration favoris :", error);
  }
};

const migrateServices = async (uid: string) => {
  try {
    const raw = await AsyncStorage.getItem(SERVICES_KEY);
    const localServices = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(localServices) || localServices.length === 0) return;

    const cloudServices = await getUserCollection<{ id: string }>(
      uid,
      "services"
    );
    const cloudIds = new Set(cloudServices.map((s) => String(s.id)));

    await Promise.all(
      localServices
        .filter((service: any) => !cloudIds.has(String(service.id)))
        .map((service: any) =>
          setUserDoc(uid, "services", String(service.id), service)
        )
    );
  } catch (error) {
    console.error("Erreur migration cultes :", error);
  }
};

const migrateNotes = async (uid: string) => {
  try {
    const raw = await AsyncStorage.getItem(NOTES_KEY);
    const localNotes = raw ? JSON.parse(raw) : null;
    if (!localNotes) return;

    const cloudNotes = await getUserSingleDoc(uid, "notesSections");
    if (cloudNotes) return; // le cloud a déjà des notes : on ne les écrase pas

    await setUserSingleDoc(uid, "notesSections", localNotes);
  } catch (error) {
    console.error("Erreur migration notes :", error);
  }
};
