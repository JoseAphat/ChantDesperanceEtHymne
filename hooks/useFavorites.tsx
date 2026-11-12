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

/* ───────────── État partagé au niveau du module ─────────────
 * Partagé entre toutes les instances du hook (FavoritesScreen, ChantDetails…),
 * pour que tous les écrans voient les mêmes opérations en cours.
 */

// Verrou : une seule lecture-modification-écriture locale à la fois.
let lock: Promise<unknown> = Promise.resolve();
const withLock = <T,>(fn: () => Promise<T>): Promise<T> => {
  const run = lock.then(fn, fn);
  lock = run.catch(() => undefined);
  return run;
};

// Opérations locales déjà faites mais pas encore confirmées côté cloud.
const pendingDeletes = new Set<string>();
const pendingAdds = new Map<string, FavoriteSong>();

// Incrémenté à chaque modification locale : sert à détecter une lecture cloud périmée.
let mutationCount = 0;

/* ───────────── Stockage local ───────────── */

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
    mutationCount++;
    if (user) {
      pendingDeletes.delete(song.id);
      pendingAdds.set(song.id, song);
    }

    // 1) Mise à jour locale immédiate : l'interface répond à l'instant.
    await withLock(async () => {
      const favorites = await readLocalFavorites();
      const withoutExisting = favorites.filter((f) => f.id !== song.id);
      await writeLocalFavorites([...withoutExisting, song]);
    });

    // 2) Synchronisation cloud en arrière-plan : ne bloque jamais le clic.
    if (user) {
      setUserDoc(user.uid, COLLECTION, String(song.id), song)
        .then(() => {
          // Confirmé côté cloud : on n'a plus besoin de le garder en attente.
          if (pendingAdds.get(song.id) === song) pendingAdds.delete(song.id);
        })
        .catch((error) =>
          console.error("Erreur sync favori (arrière-plan) :", error)
        );
    }
  };

  const getFavorites = async (): Promise<FavoriteSong[]> => {
    // Toujours répondre avec le cache local en premier : réponse instantanée.
    const local = await withLock(readLocalFavorites);

    if (user) {
      const startedAt = mutationCount;

      // Rafraîchit le cache local depuis le cloud, en arrière-plan.
      getUserCollection<FavoriteSong>(user.uid, COLLECTION)
        .then((cloudFavorites) =>
          withLock(async () => {
            // Une modification locale a eu lieu pendant la lecture : cette
            // lecture est périmée, on ne l'applique pas.
            if (mutationCount !== startedAt) return;

            // Applique par-dessus le cloud ce qui est encore en attente.
            const merged = [
              ...cloudFavorites.filter((f) => !pendingDeletes.has(f.id)),
              ...Array.from(pendingAdds.values()).filter(
                (a) => !cloudFavorites.some((c) => c.id === a.id)
              ),
            ];
            await writeLocalFavorites(merged);
          })
        )
        .catch((error) =>
          console.error("Erreur rafraîchissement favoris (arrière-plan) :", error)
        );
    }

    return local;
  };

  const removeFavorite = async (songId: string): Promise<void> => {
    mutationCount++;
    if (user) {
      pendingAdds.delete(songId);
      pendingDeletes.add(songId);
    }

    await withLock(async () => {
      const favorites = await readLocalFavorites();
      await writeLocalFavorites(favorites.filter((f) => f.id !== songId));
    });

    if (user) {
      deleteUserDoc(user.uid, COLLECTION, String(songId))
        .then(() => {
          // Confirmé côté cloud.
          pendingDeletes.delete(songId);
        })
        .catch((error) =>
          // On garde la suppression en attente : le chant ne revient pas
          // à l'écran même si le cloud n'a pas encore été mis à jour.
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
    const local = await withLock(readLocalFavorites);
    return local.some((f) => f.id === songId);
  };

  return { addFavorite, getFavorites, removeFavorite, isFavorite };
};

export default useFavorites;