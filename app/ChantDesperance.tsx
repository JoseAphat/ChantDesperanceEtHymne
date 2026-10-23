import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation, useRouter } from "expo-router";
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";

import { setSearchResults } from "@/utils/searchResultsStore";
import { searchSongs, warmupSearchCache } from "@/utils/searchSongs";

const SEARCH_HISTORY_KEY = "@search_history";
const MAX_HISTORY_ITEMS = 10;
const NAVIGATION_LOCK_MS = 800;

const options = [
  {
    id: "1",
    title: "Chant d'Espérance Français",
    image: require("../assets/images/CE.png"),
  },
  {
    id: "3",
    title: "Chant d'Espérance Créole",
    image: require("../assets/images/CE.png"),
  },
  {
    id: "4",
    title: "Mélodies Joyeuses Français",
    image: require("../assets/images/Mjoyeuses.png"),
  },
  {
    id: "5",
    title: "Mélodies Joyeuses Créole",
    image: require("../assets/images/Mjoyeuses.png"),
  },
  {
    id: "6",
    title: "Réveillons-Nous Français",
    image: require("../assets/images/reveillons-nous.png"),
  },
  {
    id: "7",
    title: "Réveillons-Nous Créole",
    image: require("../assets/images/reveillons-nous.png"),
  },
  {
    id: "8",
    title: "La Voix du Réveil Français",
    image: require("../assets/images/VoixReve.png"),
  },
  {
    id: "9",
    title: "La Voix du Réveil Créole",
    image: require("../assets/images/VoixReve.png"),
  },
  {
    id: "10",
    title: "Réveillons-Nous Chrétiens",
    image: require("../assets/images/reveillons-nous-chretiens.png"),
  },
  {
    id: "11",
    title: "L'Ombre du Réveil",
    image: require("../assets/images/ombre-du-reveil.png"),
  },
  {
    id: "12",
    title: "Haïti Chante Avec Radio Lumière",
    image: require("../assets/images/haiti-chante.png"),
  },
  {
    id: "13",
    title: "Gloire à l'Agneau",
    image: require("../assets/images/gloireAgneau.png"),
  },
  {
    id: "14",
    title: "Écho des Élus",
    image: require("../assets/images/echo-des-elus.png"),
  },
];

type OptionTitle = (typeof options)[number]["title"];

const optionRoutes: Record<OptionTitle, string> = {
  "Chant d'Espérance Français": "ChantDesperanceFrancais",
  "Chant d'Espérance Créole": "ChantDesperanceCreole",
  "Mélodies Joyeuses Français": "MelodieJoyeusesFrancais",
  "Mélodies Joyeuses Créole": "MelodieJoyeusesCreole",
  "Réveillons-Nous Chrétiens": "ReveillonsNousChretiens",
  "Réveillons-Nous Français": "ReveillonsNousFrancais",
  "Réveillons-Nous Créole": "ReveillonsNousCreole",
  "La Voix du Réveil Français": "LaVoixDuReveilFrancais",
  "La Voix du Réveil Créole": "LaVoixDuReveilCreole",
  "L'Ombre du Réveil": "LombreDuReveil",
  "Haïti Chante Avec Radio Lumière": "HaitiChante",
  "Gloire à l'Agneau": "GloireAGneau",
  "Écho des Élus": "EchoDesElus",
};

// ---------------------------------------------------------------------------
// Catégories autorisées pour la recherche de CETTE page :
// uniquement les 13 recueils affichés dans la liste "options".
// La comparaison ignore accents, majuscules, apostrophes et tirets, donc
// "Chant d'Esperance Francais" == "Chant d'Espérance Français".
// ---------------------------------------------------------------------------
const normalizeCategory = (s: string): string =>
  (s || "")
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");

const ALLOWED_CATEGORIES = new Set(options.map((o) => normalizeCategory(o.title)));

const { width: screenWidth } = Dimensions.get("window");
const isSmallScreen = screenWidth < 400;
const isMediumScreen = screenWidth >= 400 && screenWidth < 768;
const isLargeScreen = screenWidth >= 768;

const responsiveScale = (size: number) => {
  if (isSmallScreen) return scale(size * 0.9);
  if (isMediumScreen) return scale(size);
  return scale(size * 1.1);
};

const responsiveVerticalScale = (size: number) => {
  if (isSmallScreen) return verticalScale(size * 0.9);
  if (isMediumScreen) return verticalScale(size);
  return verticalScale(size * 1.1);
};

const responsiveModerateScale = (size: number) => {
  if (isSmallScreen) return moderateScale(size * 0.9);
  if (isMediumScreen) return moderateScale(size);
  return moderateScale(size * 1.1);
};

// ---------------------------------------------------------------------------
// Historique : lecture validée
// ---------------------------------------------------------------------------
const readHistory = async (): Promise<string[]> => {
  try {
    const raw = await AsyncStorage.getItem(SEARCH_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((x): x is string => typeof x === "string")
      .slice(0, MAX_HISTORY_ITEMS);
  } catch (error) {
    console.error("Erreur lors de la lecture de l'historique:", error);
    return [];
  }
};

const ChantDesperance: React.FC = () => {
  const navigation = useNavigation();
  const router = useRouter();
  const [inputValue, setInputValue] = useState<string>("");
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [showHistory, setShowHistory] = useState<boolean>(false);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const insets = useSafeAreaInsets();

  const isSearchingRef = useRef(false);
  const isNavigating = useRef(false);
  const navigationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: "Chant d'Espérance",
      headerTitleStyle: {
        color: "#0A1E42",
        fontSize: moderateScale(16),
      },
      headerStyle: {
        height: verticalScale(110),
        backgroundColor: "#dfdedcf7",
      },
      headerTitleAlign: "center",
      headerLeft: () => (
        <View
          style={{
            width: scale(40),
            height: verticalScale(40),
            marginLeft: scale(20),
            justifyContent: "center",
          }}
        >
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons
              name="arrow-back"
              size={responsiveModerateScale(20)}
              color="#0A1E42"
            />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation]);

  useEffect(() => {
    readHistory().then(setSearchHistory);

    // Préchauffe le cache de recherche en arrière-plan : la 1ère recherche
    // n'a plus à tout normaliser d'un coup.
    warmupSearchCache();

    return () => {
      if (navigationTimer.current) clearTimeout(navigationTimer.current);
    };
  }, []);

  // Déverrouille la navigation quand on revient sur l'écran
  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      isNavigating.current = false;
    });
    return unsubscribe;
  }, [navigation]);

  // -------------------------------------------------------------------------
  // Historique
  // -------------------------------------------------------------------------
  const saveToHistory = async (searchTerm: string) => {
    try {
      const trimmedTerm = searchTerm.trim();
      if (!trimmedTerm) return;

      const currentHistory = await readHistory();
      const updatedHistory = [
        trimmedTerm,
        ...currentHistory.filter((item) => item !== trimmedTerm),
      ].slice(0, MAX_HISTORY_ITEMS);

      await AsyncStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updatedHistory));
      setSearchHistory(updatedHistory);
    } catch (error) {
      console.error("Erreur lors de la sauvegarde de l'historique:", error);
    }
  };

  const clearHistory = async () => {
    try {
      await AsyncStorage.removeItem(SEARCH_HISTORY_KEY);
      setSearchHistory([]);
    } catch (error) {
      console.error("Erreur lors de la suppression de l'historique:", error);
    }
  };

  const removeHistoryItem = async (itemToRemove: string) => {
    try {
      const currentHistory = await readHistory();
      const updatedHistory = currentHistory.filter((item) => item !== itemToRemove);
      await AsyncStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updatedHistory));
      setSearchHistory(updatedHistory);
    } catch (error) {
      console.error("Erreur lors de la suppression de l'élément:", error);
    }
  };

  // -------------------------------------------------------------------------
  // Navigation sécurisée (évite les doubles empilements d'écrans)
  // -------------------------------------------------------------------------
  const safePush = useCallback(
    (to: Parameters<typeof router.push>[0]) => {
      if (isNavigating.current) return;
      isNavigating.current = true;
      router.push(to);

      if (navigationTimer.current) clearTimeout(navigationTimer.current);
      navigationTimer.current = setTimeout(() => {
        isNavigating.current = false;
      }, NAVIGATION_LOCK_MS);
    },
    [router]
  );

  // -------------------------------------------------------------------------
  // Recherche (rapide : searchSongs + store en mémoire)
  // -------------------------------------------------------------------------
  const runSearch = async (rawTerm: string, opts: { saveHistory: boolean }) => {
    const term = rawTerm.trim();
    if (!term) return;
    if (isSearchingRef.current || isNavigating.current) return;

    isSearchingRef.current = true;
    Keyboard.dismiss();
    setShowHistory(false);
    setIsSearching(true);

    try {
      // Laisse React afficher l'indicateur avant que la recherche ne
      // monopolise le thread JS.
      await new Promise<void>((resolve) => setTimeout(resolve, 0));

      // On ne garde que les chants des 13 catégories de cette page
      const results = searchSongs(term).filter((r) =>
        ALLOWED_CATEGORIES.has(normalizeCategory(r.category))
      );

      if (results.length > 0) {
        if (opts.saveHistory) {
          await saveToHistory(term);
        }
        // Store en mémoire : pas de JSON.stringify géant dans les params.
        setSearchResults(results);
        safePush({
          pathname: "./SearchResults",
          params: { fromStore: "true" },
        });
      } else {
        Alert.alert("Recherche", "Aucun résultat trouvé");
      }
    } catch (error) {
      console.error("Erreur lors de la recherche:", error);
      Alert.alert("Erreur", "Impossible d'effectuer la recherche. Réessayez.");
    } finally {
      isSearchingRef.current = false;
      setIsSearching(false);
    }
  };

  const handleSearch = () => runSearch(inputValue, { saveHistory: true });

  const handleHistoryItemPress = (item: string) => {
    setInputValue(item);
    runSearch(item, { saveHistory: false });
  };

  const handleOptionPress = (optionId: string, optionTitle: string) => {
    const routeName = optionRoutes[optionTitle as OptionTitle];
    if (routeName) {
      safePush(routeName as any);
    } else {
      console.warn(`Route non définie pour l'option: ${optionTitle}`);
    }
  };

  // Si le nombre d'options est impair, la dernière est centrée sur sa propre ligne
  const hasOrphan = options.length % 2 === 1;
  const gridOptions = hasOrphan ? options.slice(0, -1) : options;
  const orphanOption = hasOrphan ? options[options.length - 1] : null;

  const renderOption = (item: (typeof options)[number]) => (
    <TouchableOpacity
      onPress={() => handleOptionPress(item.id, item.title)}
      style={styles.chantItem}
    >
      <View style={styles.imageShadow}>
        <Image source={item.image} style={styles.chantImage} />
      </View>
      <Text style={styles.chantTitle}>{item.title}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Barre de recherche */}
      <View style={styles.searchWrapper}>
        <View style={styles.searchContainer}>
          <TextInput
            placeholder="Rechercher un chant (n°, titre, paroles)"
            placeholderTextColor="gray"
            returnKeyType="search"
            autoCapitalize="sentences"
            style={styles.textInput}
            value={inputValue}
            onChangeText={setInputValue}
            onSubmitEditing={handleSearch}
            onFocus={() => setShowHistory(true)}
          />

          {isSearching ? (
            <ActivityIndicator
              size="small"
              color="#dfdedcf7"
              style={styles.searchSpinner}
            />
          ) : (
            inputValue.length > 0 && (
              <TouchableOpacity
                onPress={() => setInputValue("")}
                style={styles.clearButton}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MaterialIcons
                  name="clear"
                  size={responsiveModerateScale(16)}
                  style={styles.clearIcon}
                />
              </TouchableOpacity>
            )
          )}
        </View>

        {/* Historique de recherche */}
        {showHistory && searchHistory.length > 0 && (
          <View style={styles.historyContainer}>
            <View style={styles.historyHeader}>
              <Text style={styles.historyTitle}>Recherches récentes</Text>
              <TouchableOpacity onPress={clearHistory}>
                <Text style={styles.clearHistoryText}>Effacer tout</Text>
              </TouchableOpacity>
            </View>
            <ScrollView
              style={styles.historyList}
              nestedScrollEnabled={true}
              keyboardShouldPersistTaps="handled"
            >
              {searchHistory.map((item) => (
                <View key={item} style={styles.historyItem}>
                  <TouchableOpacity
                    style={styles.historyItemButton}
                    onPress={() => handleHistoryItemPress(item)}
                  >
                    <Ionicons
                      name="time-outline"
                      size={responsiveModerateScale(18)}
                      color="#dfdedcf7"
                      style={styles.historyIcon}
                    />
                    <Text style={styles.historyItemText}>{item}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => removeHistoryItem(item)}
                    style={styles.removeButton}
                  >
                    <Ionicons
                      name="close"
                      size={responsiveModerateScale(18)}
                      color="#dfdedcf7"
                    />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          </View>
        )}
      </View>

      {/* Liste des options */}
      <FlatList
        data={gridOptions}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={{
          paddingBottom: insets.bottom + responsiveVerticalScale(20),
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => renderOption(item)}
        ListFooterComponent={
          orphanOption ? (
            <View style={styles.lastRowWrapper}>{renderOption(orphanOption)}</View>
          ) : null
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A1E42",
    paddingHorizontal: responsiveScale(10),
    paddingTop: responsiveVerticalScale(0),
  },
  searchWrapper: {
    position: "relative",
    zIndex: 1000,
  },
  searchContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: responsiveVerticalScale(10),
    marginBottom: responsiveVerticalScale(20),
    marginHorizontal: responsiveScale(10),
    position: "relative",
    maxWidth: isLargeScreen ? responsiveScale(400) : "100%",
    alignSelf: "center",
  },
  textInput: {
    flex: 1,
    height: responsiveVerticalScale(48),
    borderBottomColor: "#dfdedcf7",
    borderBottomWidth: moderateScale(2),
    paddingLeft: responsiveScale(15),
    paddingRight: responsiveScale(45),
    color: "#dfdedcf7",
    fontSize: responsiveModerateScale(13),
    backgroundColor: "transparent",
    minWidth: responsiveScale(250),
    maxWidth: responsiveScale(350),
    ...(Platform.OS === "android" && {
      borderStyle: "solid",
      borderBottomColor: "#FFFFFF",
      borderBottomWidth: 1,
      underlineColorAndroid: "#dfdedcf7",
    }),
    ...(Platform.OS === "ios" && {
      borderBottomColor: "#dfdedcf7",
      borderBottomWidth: moderateScale(1),
    }),
  },
  clearButton: {
    position: "absolute",
    right: responsiveScale(10),
    backgroundColor: "#ddd",
    borderRadius: responsiveScale(15),
    width: responsiveScale(15),
    height: responsiveScale(15),
    justifyContent: "center",
    alignItems: "center",
  },
  clearIcon: {
    color: "#4846468a",
  },
  searchSpinner: {
    position: "absolute",
    right: responsiveScale(8),
  },
  historyContainer: {
    backgroundColor: "#1a2d52",
    borderRadius: responsiveModerateScale(12),
    marginHorizontal: responsiveScale(10),
    marginTop: responsiveVerticalScale(-10),
    padding: responsiveScale(12),
    maxHeight: responsiveVerticalScale(250),
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
    elevation: 8,
    maxWidth: isLargeScreen ? responsiveScale(400) : "100%",
    alignSelf: "center",
    width: "100%",
  },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: responsiveVerticalScale(10),
    paddingBottom: responsiveVerticalScale(8),
    borderBottomWidth: 1,
    borderBottomColor: "#dfdedcf7",
  },
  historyTitle: {
    color: "#dfdedcf7",
    fontSize: responsiveModerateScale(14),
    fontWeight: "bold",
  },
  clearHistoryText: {
    color: "#ff6b6b",
    fontSize: responsiveModerateScale(12),
    fontWeight: "600",
  },
  historyList: {
    maxHeight: responsiveVerticalScale(180),
  },
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: responsiveVerticalScale(10),
    borderBottomWidth: 0.5,
    borderBottomColor: "#dfdedc50",
  },
  historyItemButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  historyIcon: {
    marginRight: responsiveScale(10),
  },
  historyItemText: {
    color: "#dfdedcf7",
    fontSize: responsiveModerateScale(13),
    flex: 1,
  },
  removeButton: {
    padding: responsiveScale(5),
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  // Conteneur du dernier bouton quand le nombre d'options est impair
  lastRowWrapper: {
    width: "100%",
    alignItems: "center",
  },
  chantItem: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#dfdedcf7",
    borderRadius: responsiveModerateScale(12),
    width: "43%",
    minHeight: responsiveVerticalScale(80),
    marginBottom: responsiveVerticalScale(12),
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: responsiveModerateScale(6),
    elevation: 5,
    borderColor: "#eb410e",
    borderLeftWidth: responsiveModerateScale(2),
    borderRightWidth: responsiveModerateScale(2),
  },
  imageShadow: {
    borderRadius: responsiveModerateScale(25),
    backgroundColor: "transparent",
    shadowColor: "#13060249",
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: responsiveModerateScale(4),
    elevation: 4,
  },
  chantImage: {
    borderRadius: responsiveModerateScale(25),
    width: responsiveScale(55),
    height: responsiveVerticalScale(45),
  },
  chantTitle: {
    fontSize: responsiveModerateScale(12),
    fontWeight: "bold",
    color: "#0A1E42",
    textAlign: "center",
    lineHeight: responsiveModerateScale(15),
    paddingHorizontal: responsiveScale(2),
    flexShrink: 1,
  },
});

export default ChantDesperance;