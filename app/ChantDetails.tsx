import { categoryMap } from "@/components/data/categoryMap";
import { MaterialIcons } from "@expo/vector-icons";
import AntDesign from "@expo/vector-icons/AntDesign";
import Ionicons from "@expo/vector-icons/Ionicons";
import useFavorites from "@/hooks/useFavorites";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Image,
  Modal,
  Platform,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";
import { FontProvider } from "../font/FontContext";
import AdBanner from "@/components/AdBanner";
import { useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Clé de stockage des cultes (même clé que ServiceDetails / Culte)
const SERVICES_STORAGE_KEY = "@notes_services";

/* ---------- helpers tolérants ---------- */
const normalize = (s?: string) =>
  (s ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[.,/#!$%^&*;:{}=\-_`~()'"?«»]/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();

const resolveCategoryKey = (cat: any): string | undefined => {
  const wanted = normalize(String(cat || ""));
  const keys = Object.keys(categoryMap || {});
  const direct = keys.find((k) => k === cat);
  if (direct) return direct;
  return keys.find((k) => normalize(k) === wanted);
};

// Texte d'un chant saisi à la main (l'ancien champ "number" est conservé s'il existe déjà)
const customText = (c: any): string =>
  [c?.number, c?.title].filter((v) => !!v && String(v).trim()).join(" ");
/* ---------- fin helpers ---------- */

/* ---------- mise en forme des paroles ---------- */
const BOLD = { fontWeight: "bold" as const };

const renderLyrics = (text: string) =>
  text.split("\n").map((line, i, arr) => {
    const nl = i < arr.length - 1 ? "\n" : "";

    // Numéro de strophe : "1." seul, ou "5. Texte..." (seul le numéro est en gras)
    const verse = line.match(/^(\d+\.)(.*)$/);
    if (verse) {
      return (
        <Text key={i}>
          <Text style={BOLD}>{verse[1]}</Text>
          {verse[2]}
          {nl}
        </Text>
      );
    }

    // "Refrain" / "Refrain:" (et "Chorus" par sécurité)
    if (/^\s*(Verse 1:|Verse 2:|Verse 3:|Verse 4:|Verse 5:|Refrain|Chorus|Kè|Kè 1|Kè 2|bridge|refren|pon|pont|Strophe 1|Strophe 2|Strophe 3|Strophe 4|Strophe 5|Strophe 6|Strophe 7|Strophe 8|1.|2.|3.)\s*:?\s*$/i.test(line)) {
      return (
        <Text key={i} style={BOLD}>
          {line}
          {nl}
        </Text>
      );
    }

    return (
      <Text key={i}>
        {line}
        {nl}
      </Text>
    );
  });
/* ---------- fin mise en forme ---------- */

const ChantDetails: React.FC = () => {
  const params = useLocalSearchParams();
  const {
    id,
    title: paramTitle = "Titre Inconnu",
    lyrics: paramLyrics = "Aucune Parole Disponible",
    author: paramAuthor = "",
    category,
    previousTitle = "",
    useStorage,
    custom,
    serviceId,
  } = params as {
    id?: string | number;
    title?: string;
    lyrics?: string;
    author?: string;
    category?: string;
    previousTitle?: string;
    useStorage?: string;
    custom?: string;
    serviceId?: string;
  };

  // Chant saisi à la main (hors de l'application) : paroles lues depuis le stockage des cultes
  const isCustom = custom === "true";

  const navigation = useNavigation();
  const { addFavorite, removeFavorite, isFavorite: checkIsFavoriteLocal } = useFavorites();

  const [isFavorite, setIsFavorite] = useState(false);
  
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const [title, setTitle] = useState(paramTitle || "Titre Inconnu");
  const [author, setAuthor] = useState(paramAuthor || "");
  const [lyrics, setLyrics] = useState(
    isCustom ? "" : paramLyrics || "Aucune Parole Disponible"
  );

  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(null);

  const [fontPickerVisible, setFontPickerVisible] = useState(false);
  const [fontFamily, setFontFamily] = useState(Platform.OS === "ios" ? "System" : "sans-serif");
  const [fontWeight, setFontWeight] = useState<"normal" | "bold">("bold");
  const [fontId, setFontId] = useState("sans-serif-bold");

  // Zoom/tailles
  const [baseFontSize, setBaseFontSize] = useState(18);
  const [currentFontSize, setCurrentFontSize] = useState(18);
  const ZOOM_MIN = 0.8;
  const ZOOM_MAX = 3.0;
  const ZOOM_STEP = 0.2;
  const [zoomLevel, setZoomLevel] = useState(1);
  const scrollViewRef = useRef<ScrollView>(null);

  // charger prefs
  useEffect(() => {
    const loadSavedSettings = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem("appTheme");
        if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);

        const savedFont = await AsyncStorage.getItem("fontFamily");
        setFontFamily(savedFont || (Platform.OS === "ios" ? "System" : "sans-serif"));

        const savedFontWeight = await AsyncStorage.getItem("fontWeight");
        setFontWeight(savedFontWeight === "bold" || savedFontWeight === "normal" ? savedFontWeight : "bold");

        const savedFontId = await AsyncStorage.getItem("fontId");
        setFontId(savedFontId || "sans-serif-bold");

        const savedFontSize = await AsyncStorage.getItem("fontSize");
        if (savedFontSize) {
          const size = parseInt(savedFontSize, 10);
          setBaseFontSize(size);
          setCurrentFontSize(size);
        }

        const savedZoomLevel = await AsyncStorage.getItem("zoomLevel");
        if (savedZoomLevel) {
          const zoom = parseFloat(savedZoomLevel);
          setZoomLevel(zoom);
          const baseSize = savedFontSize ? parseInt(savedFontSize, 10) : 18;
          setCurrentFontSize(baseSize * zoom);
        }
      } catch (e) {
        console.error("Erreur chargement paramètres:", e);
      }
    };
    loadSavedSettings();
  }, []);

  // appliquer zoom
 useEffect(() => {
  const loadChantData = async () => {
    // ───── Chant hors application : on relit titre + paroles dans le culte ─────
    if (isCustom) {
      try {
        const raw = await AsyncStorage.getItem(SERVICES_STORAGE_KEY);
        const list: any[] = raw ? JSON.parse(raw) : [];
        const svc = list.find((s) => String(s.id) === String(serviceId));
        const all: any[] = Object.values(svc?.sections ?? {}).flat() as any[];
        const found = all.find((c) => String(c.id) === String(id));

        if (found) {
          setTitle(customText(found) || "Titre Inconnu");
          setLyrics(
            found.lyrics && String(found.lyrics).trim()
              ? found.lyrics
              : "Aucune parole enregistrée pour ce chant."
          );
          setAuthor("");
          return;
        }
      } catch (e) {
        console.error("Erreur chargement chant hors application:", e);
      }

      // Chant introuvable (supprimé ?) : on garde au moins le titre reçu
      setTitle(paramTitle || "Titre Inconnu");
      setLyrics("Aucune parole enregistrée pour ce chant.");
      setAuthor("");
      return;
    }

    const key = resolveCategoryKey(category as string);

    if (key) {
      const songsInCategory = (categoryMap as any)[key];

      if (Array.isArray(songsInCategory)) {
        const found = songsInCategory.find(
          (s: any) => String(s.id) === String(id)
        );

        if (found) {
          setTitle(found.title || "Titre Inconnu");
          setLyrics(found.lyrics || "Aucune Parole Disponible");
          setAuthor(found.author || "");
          return;
        }
      }
    }

    let finalTitle = paramTitle || "Titre Inconnu";
    let finalLyrics = paramLyrics || "Aucune Parole Disponible";
    let finalAuthor = paramAuthor || "";

    if (useStorage === "true" && id) {
      try {
        const tempDataString = await AsyncStorage.getItem(`temp_chant_${id}`);
        if (tempDataString) {
          const tempData = JSON.parse(tempDataString);
          const now = Date.now();
          if (now - tempData.timestamp < 5 * 60 * 1000) {
            finalTitle = tempData.title;
            finalLyrics = tempData.lyrics;
            finalAuthor = tempData.author || "";
          }
          await AsyncStorage.removeItem(`temp_chant_${id}`);
        }
      } catch (e) {
        console.error("Erreur récupération données temporaires:", e);
      }
    }

    try {
      if (typeof finalTitle === "string" && finalTitle.includes("%")) finalTitle = decodeURIComponent(finalTitle);
      if (typeof finalLyrics === "string" && finalLyrics.includes("%")) finalLyrics = decodeURIComponent(finalLyrics);
      if (typeof finalAuthor === "string" && finalAuthor.includes("%")) finalAuthor = decodeURIComponent(finalAuthor);
    } catch (e) {
      console.error("Erreur décodage:", e);
    }

    setTitle(finalTitle);
    setLyrics(finalLyrics);
    setAuthor(finalAuthor);
  };

  const checkIfFavorite = async () => {
    // Pas de favoris pour les chants hors application
    if (isCustom) return;
    if (!id || !category) return;
    // Vérification 100% locale : instantanée, aucun appel réseau.
    // Évite d'empiler des requêtes Firestore à chaque clic précédent/suivant.
    const uniqueId = `${category}-${id}`;
    const favoriteExists = await checkIsFavoriteLocal(uniqueId);
    setIsFavorite(favoriteExists);
  };

  loadChantData();
  checkIfFavorite();
}, [id, category, paramTitle, paramLyrics, paramAuthor, useStorage, isCustom, serviceId]);

  // header dynamique
  useEffect(() => {
    if (!title) return;
    const configureHeader = () => {
      navigation.setOptions({
        header: () => (
          <View
            style={{
              height: 100,
              backgroundColor: "#0A1E42",
              paddingTop: Platform.OS === "android" ? StatusBar.currentHeight ?? 0 : 0,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: 10,
            }}
          >
            <View>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Ionicons name="arrow-back" size={24} color="white" />
              </TouchableOpacity>
            </View>

            <Text style={{ color: "white", fontSize: 15 }}>
              {isCustom
                ? "Hors de l'application"
                : (category as string) || previousTitle || "Chant"}
            </Text>

            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <TouchableOpacity onPress={() => setFontPickerVisible(true)} style={{ padding: 8 }}>
                <MaterialIcons name="format-size" size={moderateScale(20)} color="white" />
              </TouchableOpacity>
            </View>
          </View>
        ),
      });
    };
    const t = requestAnimationFrame(() => requestAnimationFrame(configureHeader));
    return () => cancelAnimationFrame(t);
  }, [title, previousTitle, category, navigation, isCustom]);

  // zoom handlers
  const handleZoomIn = async () => {
  const newZoom = Math.min(zoomLevel + ZOOM_STEP, ZOOM_MAX);
  setZoomLevel(newZoom);
  setCurrentFontSize(baseFontSize * newZoom);
  setTimeout(() => scrollViewRef.current?.scrollTo({ y: 0, animated: true }), 100);
  await AsyncStorage.setItem("zoomLevel", newZoom.toString());
};

const handleZoomOut = async () => {
  const newZoom = Math.max(zoomLevel - ZOOM_STEP, ZOOM_MIN);
  setZoomLevel(newZoom);
  setCurrentFontSize(baseFontSize * newZoom);
  setTimeout(() => scrollViewRef.current?.scrollTo({ y: 0, animated: true }), 100);
  await AsyncStorage.setItem("zoomLevel", newZoom.toString());
};

  const styles = createStyles(theme === "dark");

  /* ---------- navigation prev/next tolérante ---------- */
  const songs = useMemo(() => {
    // Chant hors application : pas de liste, donc pas de précédent/suivant
    if (isCustom) return [];
    const key = resolveCategoryKey(category as string);
    if (!key) return [];
    const arr = (categoryMap as any)[key];
    return Array.isArray(arr) ? arr : [];
  }, [category, isCustom]);

  const idStr = useMemo(() => String(id ?? ""), [id]);

  const currentIndex = useMemo(() => {
    if (!songs.length) return -1;
    return songs.findIndex((song: { id: string | number }) => String(song.id) === idStr);
  }, [songs, idStr]);

  const previousSong = useMemo(() => {
    if (currentIndex > 0) return songs[currentIndex - 1];
    return null;
  }, [currentIndex, songs]);

  const nextSong = useMemo(() => {
    if (currentIndex >= 0 && currentIndex < songs.length - 1) return songs[currentIndex + 1];
    return null;
  }, [currentIndex, songs]);

  // affiche l'erreur seulement si aucune liste ET pas de paroles
  if (!isCustom && (!lyrics || String(lyrics).trim() === "") && currentIndex === -1 && songs.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Erreur : Chanson introuvable</Text>
      </View>
    );
  }
  /* ---------- fin bloc tolérant ---------- */

  const handleFavoritePress = async () => {
  const uniqueId = `${category}-${id}`;

  if (isFavorite) {
    await removeFavorite(uniqueId);
    setIsFavorite(false);
    setConfirmationMessage("Chant retiré des favoris");
  } else {
    const newFavorite = { 
      id: uniqueId, 
      title, 
      lyrics, 
      category: (category as string) ?? "", 
      originalId: String(id ?? ""),  
      author 
    };
    await addFavorite(newFavorite);
    setIsFavorite(true);
    setConfirmationMessage("Chant ajouté aux favoris");
  }
  setTimeout(() => setConfirmationMessage(null), 2000);
};

  const handleShare = async () => {
    const appLink = "https://play.google.com/store/apps/details?id=com.berly.ChantDesperance";
    const messagePerso = "Retrouvez plus de cantiques dans l'application!";
    const authorText = author ? `\nAuteur : ${author}` : "";
    try {
      await Share.share({
        message: `Titre : ${title}${authorText}\n\nParoles :\n${lyrics}\n\n${messagePerso}\n${appLink}`,
      });
    } catch (e) {
      console.error("Erreur partage:", e);
    }
  };

  const handleToggleNightMode = async () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    await AsyncStorage.setItem("appTheme", newTheme);
  };

  const handleFontChange = async (
    newFontFamily: string,
    weight?: "bold" | "normal",
    fId?: string
  ) => {
    setFontFamily(newFontFamily);
    setFontWeight(weight || "normal");
    try {
      await AsyncStorage.setItem("fontFamily", newFontFamily);
      await AsyncStorage.setItem("fontWeight", weight || "normal");
      await AsyncStorage.setItem("fontId", fId || "");
    } catch (e) {
      console.error("Erreur sauvegarde police:", e);
    }
    setFontPickerVisible(false);
  };

  return (
    <FontProvider>
      <View style={styles.container}>
        <Text style={styles.title}>{title}</Text>

        {/* CONTENEUR PRINCIPAL CORRIGÉ */}
        <View style={styles.contentContainer}>
          <ScrollView
            ref={scrollViewRef}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <Text
              selectable
              style={[
                styles.lyricsText,
                {
                  fontSize: currentFontSize,
                  fontFamily: fontFamily === "System" ? undefined : fontFamily,
                  lineHeight: currentFontSize * 1.4
                }
              ]}
            >
              {renderLyrics(lyrics)}
            </Text>            
          </ScrollView>
        </View>
        {/* Prev/Next : visibles seulement si une liste existe */}
        {songs.length > 0 && (
          <View style={styles.fixedNavigationButtons}>
            <TouchableOpacity
              style={[styles.button, !previousSong && styles.disabledButton]}
              onPress={() =>
                previousSong &&
               router.replace({
                pathname: "./ChantDetails",
                params: {
                  id: previousSong.id,
                  title: previousSong.title,
                  category,
                  previousTitle,
                },
              })
              }
              disabled={!previousSong}
            >
              <Ionicons
                name="chevron-back-circle"
                size={30}
                color={previousSong ? (theme === "dark" ? "#555" : "#0A1E42") : "gray"}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, !nextSong && styles.disabledButton]}
              onPress={() =>
                nextSong &&
                router.replace({
                  pathname: "./ChantDetails",
                  params: {
                    id: nextSong.id,
                    title: nextSong.title,
                    category,
                    previousTitle,
                  },
              })
              }
              disabled={!nextSong}
            >
              <Ionicons
                name="chevron-forward-circle"
                size={30}
                color={nextSong ? (theme === "dark" ? "#555" : "#0A1E42") : "gray"}
              />
            </TouchableOpacity>
          </View>
        )}

        {/* Barre de zoom */}
        <View style={styles.zoomContainer}>
          <TouchableOpacity
            onPress={handleZoomOut}
            disabled={zoomLevel <= ZOOM_MIN}
            style={[styles.zoomButton, zoomLevel <= ZOOM_MIN && styles.zoomButtonDisabled]}
          >
            <MaterialIcons
              name="zoom-out"
              size={moderateScale(24)}
              color={
                zoomLevel <= ZOOM_MIN ? (theme === "dark" ? "#666" : "#999") : theme === "dark" ? "#fff" : "#0A1E42"
              }
            />
            <Text
              style={[
                styles.zoomButtonText,
                {
                  color:
                    zoomLevel <= ZOOM_MIN
                      ? theme === "dark" ? "#666" : "#999"
                      : theme === "dark" ? "#fff" : "#0A1E42",
                },
              ]}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleZoomIn}
            disabled={zoomLevel >= ZOOM_MAX}
            style={[styles.zoomButton, zoomLevel >= ZOOM_MAX && styles.zoomButtonDisabled]}
          >
            <MaterialIcons
              name="zoom-in"
              size={moderateScale(24)}
              color={
                zoomLevel >= ZOOM_MAX ? (theme === "dark" ? "#666" : "#999") : theme === "dark" ? "#fff" : "#0A1E42"
              }
            />
            <Text
              style={[
                styles.zoomButtonText,
                {
                  color:
                    zoomLevel >= ZOOM_MAX
                      ? theme === "dark" ? "#666" : "#999"
                      : theme === "dark" ? "#fff" : "#0A1E42",
                },
              ]}
            />
          </TouchableOpacity>
        </View>

        {/* Footer actions */}
        <View style={[styles.footer, isCustom && { justifyContent: "center" }]}>
          {/* Favoris : uniquement pour les chants de l'application */}
          {!isCustom && (
            <TouchableOpacity style={styles.footerButton} onPress={handleFavoritePress}>
              <AntDesign name="star" size={32} color={isFavorite ? "gold" : "gray"} />
              <Text style={styles.footerButtonText}>{isFavorite ? "Retirer" : "Favoris"}</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.footerButton} onPress={handleShare}>
            <AntDesign name="share-alt" size={28} color="white" />
            <Text style={styles.footerButtonText}>Partager</Text>
          </TouchableOpacity>
        </View>

        {/* Modal choix de police */}
        <Modal visible={fontPickerVisible} transparent animationType="slide" onRequestClose={() => setFontPickerVisible(false)}>
          <TouchableOpacity
            style={{
              flex: 1,
              backgroundColor: "rgba(0,0,0,0.5)",
              justifyContent: "center",
              alignItems: "center",
            }}
            onPress={() => setFontPickerVisible(false)}
          >
            <TouchableOpacity
              style={{
                backgroundColor: theme === "dark" ? "#2c2c2c" : "#fff",
                width: "85%",
                borderRadius: 12,
                padding: 20,
                maxHeight: "60%",
              }}
              onPress={() => {}}
            >
              <ScrollView showsVerticalScrollIndicator={false}>
                {[
                  {
                    name: Platform.OS === "ios" ? "Helvetica" : "sans-serif",
                    displayName: "Sans Serif",
                    fontWeight: "normal" as const,
                    id: "sans-serif-normal",
                  },
                  {
                    name: Platform.OS === "ios" ? "Georgia" : "serif",
                    displayName: "Serif",
                    fontWeight: "normal" as const,
                    id: "serif-georgia",
                  },
                  {
                    name: Platform.OS === "ios" ? "Bradley Hand" : "cursive",
                    displayName: "Cursive",
                    fontWeight: "normal" as const,
                    id: "cursive-normal",
                  },
                ].map((font) => {
                  const isSelected = fontFamily === font.name && fontWeight === (font.fontWeight || "normal");
                  return (
                    <TouchableOpacity
                      key={font.id}
                      onPress={() => handleFontChange(font.name, font.fontWeight, font.id)}
                      style={{
                        paddingVertical: 10,
                        paddingHorizontal: 5,
                        marginVertical: 5,
                        borderRadius: 8,
                        backgroundColor: isSelected ? (theme === "dark" ? "#4a90e2" : "#e3f2fd") : "transparent",
                        borderWidth: isSelected ? 2 : 1,
                        borderColor: isSelected ? "#4a90e2" : theme === "dark" ? "#555" : "#ddd",
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: font.name,
                          fontSize: 16,
                          fontWeight: font.fontWeight || "normal",
                          color: theme === "dark" ? "#fff" : "#000",
                          textAlign: "center",
                        }}
                      >
                        {font.displayName}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <TouchableOpacity
                onPress={() => setFontPickerVisible(false)}
                style={{
                  marginTop: 15,
                  padding: 12,
                  backgroundColor: "#0A1E42",
                  borderRadius: 8,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "white", fontSize: 16, fontWeight: "bold" }}>Fermer</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>

        {/* Mode Nuit */}
        <View style={styles.switchContainer}>
          <Text style={[styles.switchLabel, { color: theme === "dark" ? "#fff" : "#000", marginLeft: 15 }]}>
            Mode: {theme === "dark" ? "🌙 Nuit" : "☀️ Jour"}
          </Text>
          <Switch
            value={theme === "dark"}
            onValueChange={handleToggleNightMode}
            trackColor={{ false: "#ccc", true: "#4a90e2" }}
            thumbColor={theme === "dark" ? "#fff" : "#0A1E42"}
            style={{ marginTop: verticalScale(3) }}
            ios_backgroundColor="#ccc"
          />
        </View>

        {/* Toast */}
        {confirmationMessage && (
          <View
            style={{
              position: "absolute",
              top: 400,
              alignSelf: "center",
              backgroundColor: "#0A1E42",
              padding: 12,
              borderRadius: 25,
              flexDirection: "row",
              alignItems: "center",
              zIndex: 1000,
            }}
          >
            <Image
              source={require("../assets/images/ic_launcher_foreground.png")}
              style={{ width: 30, height: 30, marginRight: 10 }}
            />
            <Text style={{ color: "#fff", fontSize: 14 }}>{confirmationMessage}</Text>
          </View>
        )}
        <AdBanner />
      </View>
    </FontProvider>
  );
};

const createStyles = (dark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: dark ? "black" : "#dfdedcf7",
    },
    contentContainer: {
      flex: 1,
      marginTop: verticalScale(10),
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 25,
      paddingBottom: verticalScale(130),
    },
    lyricsText: {
      textAlign: "center",
      color: dark ? "#fff" : "#000",
    },
    title: {
      fontSize: scale(15),
      fontWeight: "bold",
      padding: moderateScale(1),
      textAlign: "center",
      color: dark ? "#fff" : "#0A1E42",
      marginTop: verticalScale(30),
    },
    fixedNavigationButtons: {
      position: "absolute",
      bottom: verticalScale(450),
      left: 0,
      right: 0,
      flexDirection: "row",
      justifyContent: "space-between",
      paddingHorizontal: moderateScale(5),
    },
    button: {
      padding: moderateScale(-5),
      top: verticalScale(70),
    },
    disabledButton: {
      opacity: 0.5,
    },
    zoomContainer: {
      position: "absolute",
      bottom: verticalScale(40),
      left: 0,
      right: 0,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      backgroundColor: dark ? "#333" : "#e0e0e0",
      paddingHorizontal: moderateScale(20),
      paddingVertical: moderateScale(8),
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: dark ? "#555" : "#ccc",
      height: verticalScale(90),
    },
    zoomButton: {
      flexDirection: "row",
      alignItems: "center",
      padding: moderateScale(8),
      borderRadius: 8,
      minWidth: scale(80),
      justifyContent: "center",
      bottom: verticalScale(30),
    },
    zoomButtonDisabled: { opacity: 0.5 },
    zoomButtonText: { fontSize: scale(12), fontWeight: "bold", marginLeft: moderateScale(5) },
    footer: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: "#0A1E42",
      padding: moderateScale(10),
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      height: verticalScale(100),
      paddingHorizontal: moderateScale(5),
    },
    footerButton: {
      flexDirection: "row",
      alignItems: "center",
      marginRight: moderateScale(10),
      bottom: 30,
    },
    footerButtonText: {
      color: "white",
      fontSize: scale(15),
      marginLeft: moderateScale(10),
      fontWeight: "bold",
    },
    switchContainer: {
      position: "absolute",
      top: verticalScale(-2),
      left: 0,
      right: 0,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: dark ? "#555" : "#ccc",
      paddingHorizontal: scale(10),
      height: verticalScale(30),
      borderBottomWidth: 1,
      borderColor: "white",
      zIndex: 10,
    },
    switchLabel: {
      color: dark ? "white" : "black",
      fontWeight: "bold",
      fontSize: moderateScale(13),
    },
  });

export default ChantDetails;