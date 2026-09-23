// lib/notes.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";
import { authService } from "@/services/authService";
import { getUserSingleDoc, setUserSingleDoc } from "@/services/firestoreSync";

export type SectionKey = "introduction" | "partie1" | "partie2" | "partie3";

export interface Chant {
  id: string | number;
  title: string;
  lyrics: string;
  category?: string;
}

export type NotesState = Record<SectionKey, Chant[]>;

const EMPTY_STATE: NotesState = {
  introduction: [],
  partie1: [],
  partie2: [],
  partie3: [],
};

const LOCAL_KEY = "@notes_sections";
const CLOUD_DOC_ID = "notesSections";

const readLocalNotes = async (): Promise<NotesState> => {
  const raw = await AsyncStorage.getItem(LOCAL_KEY);
  return raw ? JSON.parse(raw) : EMPTY_STATE;
};

const writeLocalNotes = async (state: NotesState): Promise<void> => {
  await AsyncStorage.setItem(LOCAL_KEY, JSON.stringify(state));
};

export const getNotes = async (): Promise<NotesState> => {
  // Répond toujours avec le cache local d'abord : réponse instantanée.
  const local = await readLocalNotes();

  const user = authService.getCurrentUser();
  if (user) {
    // Rafraîchit le cache en arrière-plan pour la prochaine lecture.
    getUserSingleDoc<NotesState>(user.uid, CLOUD_DOC_ID)
      .then((cloudState) => {
        if (cloudState) return writeLocalNotes(cloudState);
      })
      .catch((error) =>
        console.error("Erreur rafraîchissement notes (arrière-plan) :", error)
      );
  }

  return local;
};

export const setNotes = async (state: NotesState): Promise<void> => {
  // Mise à jour locale immédiate.
  await writeLocalNotes(state);

  // Synchronisation cloud en arrière-plan, sans bloquer l'action.
  const user = authService.getCurrentUser();
  if (user) {
    setUserSingleDoc(user.uid, CLOUD_DOC_ID, state).catch((error) =>
      console.error("Erreur écriture notes cloud (arrière-plan) :", error)
    );
  }
};

export const addChantToSection = async (
  chant: Chant,
  section: SectionKey,
  defaultCategory?: string
) => {
  try {
    const state = await getNotes();
    const arr = state[section] || [];
    const exists = arr.some((c) => c.id.toString() === chant.id.toString());
    if (exists) {
      Alert.alert("Notes", "Ce chant est déjà dans cette section.");
      return { ok: false, duplicate: true };
    }
    const entry: Chant = { ...chant, category: chant.category ?? defaultCategory };
    state[section] = [...arr, entry];
    await setNotes(state);
    Alert.alert("Notes", "Chant ajouté à la section ✅");
    return { ok: true };
  } catch (e) {
    console.log("Erreur ajout notes:", e);
    Alert.alert("Erreur", "Impossible d'ajouter ce chant.");
    return { ok: false, error: true };
  }
};
