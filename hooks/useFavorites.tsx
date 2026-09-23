import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "@/hooks/useAuth";
import {
  deleteUserDoc,
  getUserCollection,
  setUserDoc,
} from "@/services/firestoreSync";

interface FavoriteSong {
  id: string;
  title: string;
  lyrics: string;
  category: string;
  type?: string;
  originalId?: string;
}

interface UseFavoritesReturn {
  addFavorite: (song: FavoriteSong) => Promise<void>;
  getFavorites: () => Promise<FavoriteSong[]>;
  removeFavorite: (songId: string) => Promise<void>;
  isFavorite: (songId: string) => Promise<boolean>;
}

const FAVORITES_KEY = "@favorites_local";
const COLLECTION = "favorites";

const readLocalFavorites = async (): Promise<FavoriteSong[]> => {
  try {
    const raw = await AsyncStorage.getItem(FAVORITES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Erreur lors de la lecture des favoris :", error);
    return [];
  }
};

const writeLocalFavorites = async (favorites: FavoriteSong[]): Promise<void> => {
  await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
};

const useFavorites = (): UseFavoritesReturn => {
  const { user } = useAuth();

  const addFavorite = async (song: FavoriteSong): Promise<void> => {
    // 1) Mise à jour locale immédiate : l'interface répond à l'instant.
    const favorites = await readLocalFavorites();
    const withoutExisting = favorites.filter((f) => f.id !== song.id);
    const next = [...withoutExisting, song];
    await writeLocalFavorites(next);

    // 2) Synchronisation cloud en arrière-plan : ne bloque jamais le clic.
    if (user) {
      setUserDoc(user.uid, COLLECTION, String(song.id), song).catch((error) =>
        console.error("Erreur sync favori (arrière-plan) :", error)
      );
    }
  };

  const getFavorites = async (): Promise<FavoriteSong[]> => {
    // Toujours répondre avec le cache local en premier : réponse instantanée.
    const local = await readLocalFavorites();

    if (user) {
      // Rafraîchit le cache cloud en arrière-plan pour la prochaine lecture,
      // sans jamais faire attendre l'utilisateur sur le réseau.
      getUserCollection<FavoriteSong>(user.uid, COLLECTION)
        .then((cloudFavorites) => writeLocalFavorites(cloudFavorites))
        .catch((error) =>
          console.error("Erreur rafraîchissement favoris (arrière-plan) :", error)
        );
    }

    return local;
  };

  const removeFavorite = async (songId: string): Promise<void> => {
    const favorites = await readLocalFavorites();
    await writeLocalFavorites(favorites.filter((f) => f.id !== songId));

    if (user) {
      deleteUserDoc(user.uid, COLLECTION, String(songId)).catch((error) =>
        console.error("Erreur suppression favori cloud (arrière-plan) :", error)
      );
    }
  };

  /**
   * Vérification rapide et 100% locale — n'appelle jamais Firestore.
   * À utiliser dans les écrans qui changent souvent (ex: précédent/suivant
   * sur ChantDetails), pour éviter d'empiler des requêtes réseau inutiles.
   */
  const isFavorite = async (songId: string): Promise<boolean> => {
    const local = await readLocalFavorites();
    return local.some((f) => f.id === songId);
  };

  return { addFavorite, getFavorites, removeFavorite, isFavorite };
};

export default useFavorites;
