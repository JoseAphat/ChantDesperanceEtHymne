// app/SearchResults.tsx
import { categoryMap } from "@/components/data/categoryMap";
import { getSearchResults } from "@/utils/searchResultsStore";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";

/* ========= Constantes ========= */
const CHANT_DETAILS_ROUTE = "/ChantDetails"; // à adapter si besoin (ex: "./ChantDetails")
const LONG_LYRICS_THRESHOLD = 4000; // au-delà => on passe par AsyncStorage
const LYRICS_SEARCH_SLICE = 800; // nombre de caractères de paroles indexés
const NAVIGATION_LOCK_MS = 800;

// Nombre de caractères retirés au début du titre dans la liste
const TITLE_PREFIX_LENGTH = 4;

// Compare la catégorie sans accents, majuscules ni "_" : "Ailes_de_la_foi",
// "Ailes de la foi" et "Aile de la Foi" sont tous reconnus.
const isAilesDeLaFoi = (category: string): boolean =>
  (category || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .includes("aile");

// Titre affiché : 4 premiers caractères retirés, sauf pour "Ailes de la foi"
const displayTitle = (title: string, category: string): string => {
  if (isAilesDeLaFoi(category)) return title;
  const shortened = (title || "").slice(TITLE_PREFIX_LENGTH).trim();
  return shortened || title; // si le titre est trop court, on garde l'original
};

/* ========= Normalisation robuste (accents, tirets, apostrophes, ligatures) ========= */
const DASHES_RE =
  /[\u002D\u2010\u2011\u2012\u2013\u2014\u2015\u2212\uFE58\uFE63\uFF0D]/g;
const DIACRITICS_RE = /[\u0300-\u036f]/g;

const normalizeText = (s: string) =>
  (s || "")
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(DIACRITICS_RE, "")
    .replace(DASHES_RE, " ")
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim();

/* ========= Debounce simple ========= */
function useDebouncedValue<T>(value: T, delay = 250) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

type ResultItem = {
  id: number | string;
  type: string;
  title: string;
  lyrics: string;
  category: string;
  author?: string;
};

type IndexedItem = {
  item: ResultItem;
  idStr: string;
  normTitle: string;
  normLyrics: string;
};

const mapResults = (parsed: unknown): ResultItem[] =>
  Array.isArray(parsed)
    ? parsed
        .filter((r) => r && r.id !== undefined && r.id !== null)
        .map((r) => ({
          id: r.id,
          type: r.type ?? "",
          title: r.title ?? "",
          lyrics: r.lyrics ?? "",
          category: r.category ?? "",
          author: r.author ?? "",
        }))
    : [];

// Lecture initiale (synchrone) : store en mémoire en priorité, puis repli sur
// l'ancien paramètre d'URL "results" pour compatibilité.
const readInitialResults = (legacyParam: string | undefined): ResultItem[] => {
  const fromStore = mapResults(getSearchResults());
  if (fromStore.length > 0) return fromStore;

  if (legacyParam) {
    try {
      return mapResults(JSON.parse(legacyParam));
    } catch (e) {
      console.warn("results: paramètre 'results' invalide", e);
    }
  }
  return [];
};

const SearchResults: React.FC = () => {
  const navigation = useNavigation();
  const params = useLocalSearchParams();

  // Résultats : plus d'AsyncStorage, plus de JSON.parse, plus d'écran de chargement
  const [results] = useState<ResultItem[]>(() => {
    const legacy = Array.isArray(params.results)
      ? params.results[0]
      : (params.results as string | undefined);
    return readInitialResults(legacy);
  });

  // Garde anti double-appui sur les items
  const isNavigating = useRef(false);
  const navTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    return () => {
      if (navTimer.current) clearTimeout(navTimer.current);
    };
  }, []);

  // Catégorie transmise (facultatif)
  const category = useMemo(() => {
    const c = Array.isArray(params.category)
      ? params.category[0]
      : (params.category as string) || "";
    return c;
  }, [params.category]);

  useEffect(() => {
    const barTop = Platform.OS === "android" ? (StatusBar.currentHeight ?? 0) : 0;
    const title =
      (category && (category as string) in categoryMap ? category : "Recherche") ||
      "Recherche";

    navigation.setOptions({
      header: () => (
        <SafeAreaView style={{ backgroundColor: "#0A1E42" }}>
          <View
            style={{
              paddingTop: barTop, // évite chevauchement Android
              paddingHorizontal: 20,
              paddingBottom: 16,
              height: 80,
              backgroundColor: "#0A1E42",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            {/* Back */}
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              hitSlop={{ top: 10, left: 10, bottom: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Retour"
            >
              <Ionicons name="arrow-back" size={26} color="#fff" />
            </TouchableOpacity>

            {/* Titre au centre */}
            <View style={{ flex: 1, paddingHorizontal: 12 }}>
              <Text
                numberOfLines={2}
                style={{
                  color: "white",
                  fontSize: 18,
                  fontWeight: "700",
                  textAlign: "center",
                }}
              >
                {title}
              </Text>
            </View>

            {/* Espace à droite pour équilibrer la flèche gauche */}
            <View style={{ width: 26 }} />
          </View>
        </SafeAreaView>
      ),
    });
  }, [navigation, category]);

  /* ========= Recherche locale ========= */
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedTerm = useDebouncedValue(searchTerm, 250);
  // Plus besoin d'un effet + faux timer : on est "en attente" tant que le
  // terme saisi n'a pas rattrapé le terme débouncé.
  const isPending = searchTerm !== debouncedTerm;

  // Index normalisé calculé UNE seule fois par jeu de résultats
  // (avant : normalisation de tous les textes à chaque frappe).
  const indexed = useMemo<IndexedItem[]>(
    () =>
      results.map((item) => ({
        item,
        idStr: String(item.id),
        normTitle: normalizeText(item.title),
        normLyrics: normalizeText(item.lyrics.slice(0, LYRICS_SEARCH_SLICE)),
      })),
    [results]
  );

  const filteredItems = useMemo(() => {
    const q = debouncedTerm.trim();
    if (!q) return results;

    if (/^\d+$/.test(q)) {
      return indexed.filter((x) => x.idStr.startsWith(q)).map((x) => x.item);
    }

    const nq = normalizeText(q);
    if (!nq) return results;

    return indexed
      .filter((x) => x.normTitle.includes(nq) || x.normLyrics.includes(nq))
      .map((x) => x.item);
  }, [debouncedTerm, indexed, results]);

  /* ========= Navigation vers le détail ========= */
  const goToDetails = useCallback(async (item: ResultItem) => {
    if (isNavigating.current) return;
    isNavigating.current = true;
    if (navTimer.current) clearTimeout(navTimer.current);
    navTimer.current = setTimeout(() => {
      isNavigating.current = false;
    }, NAVIGATION_LOCK_MS);

    const idStr = String(item.id);
    const isHuge = (item.lyrics || "").length > LONG_LYRICS_THRESHOLD;

    try {
      if (isHuge) {
        await AsyncStorage.setItem(
          `temp_chant_${idStr}`,
          JSON.stringify({
            id: idStr,
            title: item.title,
            lyrics: item.lyrics,
            author: item.author ?? "",
            category: item.category,
            previousTitle: item.type || item.category,
            timestamp: Date.now(),
          })
        );

        router.push({
          pathname: CHANT_DETAILS_ROUTE,
          params: {
            id: idStr,
            category: item.category,
            useStorage: "true",
          },
        });
      } else {
        router.push({
          pathname: CHANT_DETAILS_ROUTE,
          params: {
            id: idStr,
            title: item.title,
            category: item.category,
            previousTitle: item.type || item.category,
          },
        });
      }
    } catch (e) {
      console.error("Navigation error:", e);
      // dernier recours minimal
      router.push({
        pathname: CHANT_DETAILS_ROUTE,
        params: { id: idStr, category: item.category },
      });
    }
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: ResultItem }) => (
      <TouchableOpacity
        style={styles.itemContainer}
        onPress={() => goToDetails(item)}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={`${displayTitle(item.title, item.category)}, ${item.category}`}
      >
        {/* Badge numéro (même style que dans SongListScreen) */}
        <View style={styles.badge}>
          <Text
            style={styles.badgeText}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
          >
            {item.id}
          </Text>
        </View>

        {/* Titre + catégorie (style des favoris) */}
        <View style={styles.songDetails}>
          <Text style={styles.itemTitle} numberOfLines={1}>
            {displayTitle(item.title, item.category)}
          </Text>
          <View style={styles.categoryPill}>
            <Text style={styles.categoryPillText} numberOfLines={1}>
              {item.category}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    ),
    [goToDetails]
  );

  const keyExtractor = useCallback(
    (it: ResultItem, idx: number) => `${it.type}|${it.category}|${it.id}|${idx}`,
    []
  );

  return (
    <View style={styles.container}>
      <TextInput
        value={searchTerm}
        onChangeText={setSearchTerm}
        placeholder="Rechercher dans ces résultats (n°, titre, paroles)…"
        placeholderTextColor={"gray"}
        style={styles.searchInput}
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
      />
      {isPending && (
        <ActivityIndicator size="small" color="#1C1362" style={{ marginBottom: 8 }} />
      )}

      <FlatList
        data={filteredItems}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContainer}
        keyboardShouldPersistTaps="handled"
        removeClippedSubviews
        maxToRenderPerBatch={12}
        windowSize={10}
        initialNumToRender={12}
        ListEmptyComponent={
          <View style={{ alignItems: "center", marginTop: 20 }}>
            <Text style={styles.emptyText}>Aucun résultat trouvé.</Text>
            {searchTerm.length > 0 && (
              <TouchableOpacity
                style={styles.resetButton}
                onPress={() => setSearchTerm("")}
              >
                <Text style={{ color: "white" }}>Réinitialiser la recherche</Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />
    </View>
  );
};

export default SearchResults;

/* =================================== Styles =================================== */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f0f8ff",
    padding: moderateScale(20),
  },
  searchInput: {
    borderWidth: scale(1),
    borderColor: "#ccc",
    borderRadius: moderateScale(15),
    marginBottom: verticalScale(10),
    backgroundColor: "#fff",
    fontSize: moderateScale(12),
    padding: moderateScale(10),
  },
  listContainer: {
    paddingBottom: verticalScale(20),
  },
  // ---- Ligne de résultat (style FavoritesScreen) ----
  itemContainer: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
    borderLeftWidth: scale(4),
    borderLeftColor: "#0A1E42",
  },
  // ---- Badge numéro (style SongListScreen) ----
  badge: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(17),
    backgroundColor: "#0A1E42",
    alignItems: "center",
    justifyContent: "center",
    marginRight: scale(12),
  },
  badgeText: {
    color: "#fff",
    fontSize: scale(12),
    fontWeight: "700",
    paddingHorizontal: 2,
  },
  songDetails: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1a1a2e",
    marginBottom: 6,
  },
  categoryPill: {
    alignSelf: "flex-start",
    backgroundColor: "#eef0f7",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  categoryPillText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#5a5f6d",
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  emptyText: {
    textAlign: "center",
    marginTop: verticalScale(20),
    fontSize: moderateScale(16),
    color: "#777",
  },
  resetButton: {
    marginTop: verticalScale(10),
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(20),
    backgroundColor: "#1C1362",
    borderRadius: moderateScale(5),
  },
});