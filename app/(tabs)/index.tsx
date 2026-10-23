import AntDesign from "@expo/vector-icons/AntDesign";
import { Ionicons } from "@expo/vector-icons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect, useLocalSearchParams, useNavigation } from "expo-router";
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Image,
  ImageSourcePropType,
  Keyboard,
  Linking,
  Platform,
  ScrollView,
  Share,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";

import MainMenu from "@/components/MainMenu";
import { responsiveModerateScale, styles } from "@/styles/index.styles";
import { searchSongs, warmupSearchCache } from "@/utils/searchSongs";
import { setSearchResults } from "@/utils/searchResultsStore";

// ---------------------------------------------------------------------------
// Constantes (hors du composant pour ne pas être recréées à chaque rendu)
// ---------------------------------------------------------------------------
const SEARCH_HISTORY_KEY = "@search_history_main";
// Ancienne clé : les résultats ne passent plus par AsyncStorage.
// On la supprime au démarrage pour libérer l'espace éventuellement occupé.
const LEGACY_SEARCH_RESULTS_KEY = "@search_results_temp";
const MAX_HISTORY_ITEMS = 10;
const NAVIGATION_LOCK_MS = 800;

const CONTACT_EMAIL = "gedelienjosaphat@gmail.com";
const FACEBOOK_PAGE_ID = "61574869895472";
const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.berly.ChantDesperance";

// Routes centralisées (chemins absolus : indépendants de l'emplacement du
// fichier). Si une route ne fonctionne pas, ne modifiez que cet objet.
const ROUTES = {
  politique: "/Politique",
  foire: "/Foire",
  about: "/About",
  support: "/Support",
  chantDesperance: "/ChantDesperance",
  hymneEtLouange: "/HymneEtLouange",
  ailes: "/Ailes_de_la_foi",
  english: "/English",
  choeurFrancais: "/ChoeurFrancais",
  choeurCreole: "/ChoeurCreole",
  favoris: "/FavoritesScreen",
  service: "/Service",
  notes: "/Notes",
  searchResults: "/SearchResults",
} as const;

type BookItem = {
  label: string;
  image: ImageSourcePropType;
  onPress: () => void;
  disabled?: boolean;
};

// ---------------------------------------------------------------------------
// Historique : lecture / écriture centralisées et validées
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

const writeHistory = async (history: string[]): Promise<void> => {
  await AsyncStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(history));
};

export default function App() {
  const [inputValue, setInputValue] = useState<string>("");
  const [menuVisible, setMenuVisible] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [showHistory, setShowHistory] = useState<boolean>(false);
  const [isSearching, setIsSearching] = useState<boolean>(false);

  const navigation = useNavigation();
  const { fromNotes, section } = useLocalSearchParams();
  const isFromNotes = fromNotes === "true";

  // Garde anti double-appui (navigation et recherche)
  const isNavigating = useRef(false);
  const isSearchingRef = useRef(false);
  const navigationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // -------------------------------------------------------------------------
  // Montage / démontage
  // -------------------------------------------------------------------------
  useEffect(() => {
    readHistory().then(setSearchHistory);

    // Nettoyage de l'ancienne clé de résultats temporaires
    AsyncStorage.removeItem(LEGACY_SEARCH_RESULTS_KEY).catch(() => {});

    // Préchauffe le cache de recherche en arrière-plan (petits paquets,
    // ne bloque jamais l'UI), pour que la 1ère recherche ne freeze plus.
    warmupSearchCache();

    return () => {
      if (blurTimer.current) clearTimeout(blurTimer.current);
      if (navigationTimer.current) clearTimeout(navigationTimer.current);
    };
  }, []);

  // -------------------------------------------------------------------------
  // Navigation sécurisée (évite les doubles empilements d'écrans)
  // -------------------------------------------------------------------------
  const safePush = useCallback((to: Parameters<typeof router.push>[0]) => {
    if (isNavigating.current) return;
    isNavigating.current = true;
    router.push(to);

    if (navigationTimer.current) clearTimeout(navigationTimer.current);
    navigationTimer.current = setTimeout(() => {
      isNavigating.current = false;
    }, NAVIGATION_LOCK_MS);
  }, []);

  // Au retour sur l'écran : on vide la recherche, on ferme l'historique
  // et on déverrouille la navigation.
  useFocusEffect(
    useCallback(() => {
      setInputValue("");
      setShowHistory(false);
      isNavigating.current = false;
    }, [])
  );

  // Bouton Retour Android : ferme d'abord le menu, puis l'historique
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
        if (menuVisible) {
          setMenuVisible(false);
          return true;
        }
        if (showHistory) {
          setShowHistory(false);
          Keyboard.dismiss();
          return true;
        }
        return false;
      });
      return () => subscription.remove();
    }, [menuVisible, showHistory])
  );

  // -------------------------------------------------------------------------
  // Historique de recherche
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

      await writeHistory(updatedHistory);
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
      await writeHistory(updatedHistory);
      setSearchHistory(updatedHistory);
    } catch (error) {
      console.error("Erreur lors de la suppression de l'élément:", error);
    }
  };

  // -------------------------------------------------------------------------
  // Liens externes
  // -------------------------------------------------------------------------
  const openEmail = () => {
    const subject = "Demande depuis l'application Chant d'Espérance & Hymne";
    const body = "Bonjour ! Je vous contacte depuis l'application.";

    const url = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    Linking.openURL(url).catch(() => {
      Alert.alert(
        "Erreur",
        "Impossible d'ouvrir le client mail. Veuillez vérifier votre application de messagerie."
      );
    });
  };

  const openFacebook = async () => {
    const fbWebUrl = `https://www.facebook.com/profile.php?id=${FACEBOOK_PAGE_ID}`;

    const deepLinks =
      Platform.select({
        ios: [
          `fb://profile/${FACEBOOK_PAGE_ID}`,
          `fb://page/?id=${FACEBOOK_PAGE_ID}`,
          `fb://facewebmodal/f?href=${encodeURIComponent(fbWebUrl)}`,
        ],
        android: [
          `fb://profile/${FACEBOOK_PAGE_ID}`,
          `fb://page/${FACEBOOK_PAGE_ID}`,
          `fb://facewebmodal/f?href=${encodeURIComponent(fbWebUrl)}`,
          `intent://profile/${FACEBOOK_PAGE_ID}#Intent;scheme=fb;package=com.facebook.katana;end`,
        ],
      }) ?? [];

    for (const url of deepLinks) {
      try {
        await Linking.openURL(url);
        return;
      } catch {}
    }

    try {
      await Linking.openURL(fbWebUrl);
    } catch {
      Alert.alert(
        "Erreur",
        "Impossible d'ouvrir Facebook. Vérifiez que l'application est installée."
      );
    }
  };

  const handleUpdateApp = () => {
    Linking.openURL(PLAY_STORE_URL).catch(() => {
      Alert.alert("Erreur", "Impossible d'ouvrir le Play Store.");
    });
  };

  const shareApp = async () => {
    setMenuVisible(false);

    try {
      await Share.share({
        message: `Découvrez l'application Chant d'Espérance & Hymne: ${PLAY_STORE_URL}`,
      });
    } catch (error) {
      console.error("Erreur lors du partage:", error);
    }
  };

  // -------------------------------------------------------------------------
  // Header
  // -------------------------------------------------------------------------
  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: "Chant d'Espérance & Hymne",
      headerTitleStyle: {
        color: "#0A1E42",
        fontSize: moderateScale(16),
      },
      headerStyle: {
        height: verticalScale(100),
        backgroundColor: "#dfdedcf7",
      },
      headerLeft: () => (
        <View
          style={{
            width: scale(40),
            height: verticalScale(40),
            justifyContent: "center",
            alignItems: "center",
            marginLeft: scale(20),
          }}
        >
          <Image
            source={require("../../assets/images/chant.png")}
            style={{
              width: scale(40),
              height: scale(40),
              resizeMode: "contain",
            }}
          />
        </View>
      ),
      headerRight: () => (
        <TouchableOpacity
          onPress={() => setMenuVisible(true)}
          style={{ marginRight: scale(15) }}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel="Ouvrir le menu"
        >
          <AntDesign name="bars" size={moderateScale(24)} color="#001F5C" />
        </TouchableOpacity>
      ),
      headerTitleAlign: "center",
    });
  }, [navigation]);

  // -------------------------------------------------------------------------
  // Navigation
  // -------------------------------------------------------------------------
  const goToPolitique = () => {
    setMenuVisible(false);
    safePush(ROUTES.politique);
  };

  const goToFoire = () => {
    setMenuVisible(false);
    safePush(ROUTES.foire);
  };

  const goToAbout = () => {
    setMenuVisible(false);
    safePush(ROUTES.about);
  };

  const goToSupport = () => {
    setMenuVisible(false);
    safePush(ROUTES.support);
  };

  const goToChantDesperance = () => safePush(ROUTES.chantDesperance);

  const goToHymneEtLouange = () => {
    safePush({
      pathname: ROUTES.hymneEtLouange,
      params: {
        fromNotes: isFromNotes ? "true" : "false",
        section,
      },
    });
  };

  const goToAiles = () => safePush(ROUTES.ailes);
  const goToEnglish = () => safePush(ROUTES.english);
  const goToChoeurFrancais = () => safePush(ROUTES.choeurFrancais);
  const goToChoeurCreole = () => safePush(ROUTES.choeurCreole);
  const goToFavoris = () => safePush(ROUTES.favoris);
  const goToService = () => safePush(ROUTES.service);
  const goToNote = () => safePush(ROUTES.notes);

  // -------------------------------------------------------------------------
  // Recherche
  // -------------------------------------------------------------------------
  const runSearch = async (rawTerm: string, options: { saveHistory: boolean }) => {
    const term = rawTerm.trim();
    if (!term) return;
    if (isSearchingRef.current || isNavigating.current) return;

    isSearchingRef.current = true;
    Keyboard.dismiss();
    setShowHistory(false);
    setIsSearching(true);

    try {
      // Laisse React afficher l'indicateur de chargement avant que la
      // recherche (synchrone) ne monopolise le thread JS.
      await new Promise<void>((resolve) => setTimeout(resolve, 0));

      const results = searchSongs(term);

      if (results.length > 0) {
        if (options.saveHistory) {
          await saveToHistory(term);
        }
        // Store en mémoire : pas de sérialisation, pas de limite de taille.
        setSearchResults(results);
        safePush({
          pathname: ROUTES.searchResults,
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

  // Petit délai pour laisser le tap sur un élément de l'historique passer
  // avant de fermer la liste.
  const handleInputFocus = () => {
    if (blurTimer.current) clearTimeout(blurTimer.current);
    setShowHistory(true);
  };

  const handleInputBlur = () => {
    if (blurTimer.current) clearTimeout(blurTimer.current);
    blurTimer.current = setTimeout(() => setShowHistory(false), 150);
  };

  // -------------------------------------------------------------------------
  // Grille des livres
  // -------------------------------------------------------------------------
  const books: BookItem[] = [
    {
      label: "Chant d'Espérance",
      image: require("../../assets/images/CE.png"),
      onPress: goToChantDesperance,
    },
    {
      label: "Hymne & Louange",
      image: require("../../assets/images/hymne.png"),
      onPress: goToHymneEtLouange,
    },
    {
      label: "Ailes de la Foi",
      image: require("../../assets/images/ailes_de_la_foi_transparent.png"),
      onPress: goToAiles,
    },
    {
      label: "Chœurs Anglais",
      image: require("../../assets/images/anglais.png"),
      onPress: goToEnglish,
    },
    {
      label: "Chœurs Créole",
      image: require("../../assets/images/haiti.png"),
      onPress: goToChoeurCreole,
    },
    {
      label: "Chœurs Français",
      image: require("../../assets/images/franc.png"),
      onPress: goToChoeurFrancais,
    },
     {
      label: "CDF V. Créole",
      image: require("../../assets/images/cef_creole_transparent.png"),
      onPress: () =>
        Alert.alert("Information", "Cette section sera bientôt disponible."),
      disabled: true,
    },
    {
      label: "Favoris",
      image: require("../../assets/images/favorite.png"),
      onPress: goToFavoris,
    },
    {
      label: "Cultes",
      image: require("../../assets/images/newchurch.png"),
      onPress: goToService,
    },
    {
      label: "Notes",
      image: require("../../assets/images/icone_note.png"),
      onPress: goToNote,
    },
  ];

  const renderBook = (book: BookItem) => (
    <TouchableOpacity
      key={book.label}
      style={[styles.bookButton, book.disabled && styles.bookButtonDisabled]}
      onPress={book.onPress}
      accessibilityRole="button"
      accessibilityLabel={book.label}
      accessibilityState={{ disabled: !!book.disabled }}
    >
      <View style={styles.imageWrapper}>
        <Image source={book.image} style={styles.image} />
      </View>
      <Text style={styles.bookButtonText} maxFontSizeMultiplier={1.2}>
        {book.label}
      </Text>
    </TouchableOpacity>
  );

  // Si le nombre de boutons est impair, le dernier est centré sur sa propre ligne
  const hasOrphan = books.length % 2 === 1;
  const regularBooks = hasOrphan ? books.slice(0, -1) : books;
  const orphanBook = hasOrphan ? books[books.length - 1] : null;

  return (
    <SafeAreaView style={styles.container}>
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
            onFocus={handleInputFocus}
            onBlur={handleInputBlur}
            accessibilityLabel="Rechercher un chant"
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
                accessibilityRole="button"
                accessibilityLabel="Effacer la recherche"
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
              <TouchableOpacity
                onPress={clearHistory}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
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
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    accessibilityRole="button"
                    accessibilityLabel={`Supprimer ${item} de l'historique`}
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

      <LinearGradient
        colors={["#0A1E42", "#1E3A8A", "#0A1E42"]}
        style={styles.bodyContainer}
      >
        <View style={styles.decoCircle1} />
        <View style={styles.decoCircle2} />

        <ScrollView
          contentContainerStyle={styles.gridContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {regularBooks.map(renderBook)}

          {orphanBook && (
            <View style={styles.lastRowWrapper}>{renderBook(orphanBook)}</View>
          )}
        </ScrollView>
      </LinearGradient>

      <MainMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onPolitique={goToPolitique}
        onFoire={goToFoire}
        onContact={openEmail}
        onFacebook={openFacebook}
        onUpdateApp={handleUpdateApp}
        onAbout={goToAbout}
        onSupport={goToSupport}
        onShare={shareApp}
      />
    </SafeAreaView>
  );
}