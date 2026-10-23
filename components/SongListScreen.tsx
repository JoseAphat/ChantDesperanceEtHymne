// app/components/SongListScreen.tsx

import { addChantToService, SectionKey } from "@/utils/services";

import { Ionicons } from "@expo/vector-icons";
import AntDesign from "@expo/vector-icons/AntDesign";

import { router, useLocalSearchParams, useNavigation } from "expo-router";

import React, {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Alert,
  FlatList,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import {
  moderateScale,
  scale,
  verticalScale,
} from "react-native-size-matters";

// Histoires des chants français
import { getHistoire } from "./data/HistoireChantDF";

// Histoires des chants créoles
import { getHistoireCEC } from "./data/HistoireChantDC";

export interface Chant {
  id: string | number;
  title: string;
  lyrics: string;
  author?: string;
  writer?: string;
}

type NormalizeMode = "default" | "creole";

interface Props {
  data: Chant[];
  headerTitle: string;
  category: string;
  previousTitle?: string;
  normalizeMode?: NormalizeMode;
}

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

const SongListScreen: React.FC<Props> = ({
  data,
  headerTitle,
  category,
  previousTitle,
  normalizeMode = "default",
}) => {
  const navigation = useNavigation();

  const flatListRef = useRef<FlatList<Chant>>(null);

  const [showUpArrow, setShowUpArrow] = useState(false);
  const [showDownArrow, setShowDownArrow] = useState(true);
  const [searchInput, setSearchInput] = useState("");

  const params = useLocalSearchParams();

  const fromNotes = params?.fromNotes === "true";

  const section =
    (params?.section as SectionKey) || undefined;

  const serviceId =
    (params?.serviceId as string) || undefined;

  const isNumericInput = /^\d+$/.test(searchInput.trim());

  const DASHES_RE =
    /[\u002D\u2010\u2011\u2012\u2013\u2014\u2015\u2212\uFE58\uFE63\uFF0D]/g;

  const DIACRITICS_RE =
    /[\u0300-\u036f]/g;

  const PUNCT_RE =
    /[.,/#!$%^&*;:{}=_`~()'"?«»]/g;

  const MULTISPACE_RE =
    /\s{2,}/g;

  // =========================================================
  // AFFICHAGE DU TITRE
  // (4 premiers caractères retirés, sauf pour "Ailes de la foi")
  // =========================================================

  const stripTitlePrefix = !isAilesDeLaFoi(category);

  const displayTitle = (title: string): string => {
    if (!stripTitlePrefix) return title;
    const shortened = (title || "").slice(TITLE_PREFIX_LENGTH).trim();
    return shortened || title; // si le titre est trop court, on garde l'original
  };

  // =========================================================
  // HEADER
  // =========================================================

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: () => (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingTop: 60,
            paddingBottom: 40,
          }}
        >
          <Text
            style={{
              color: "white",
              fontSize: 17,
              fontWeight: "bold",
            }}
          >
            {headerTitle}
          </Text>
        </View>
      ),

      headerStyle: {
        height:
          200 +
          (Platform.OS === "android"
            ? StatusBar.currentHeight ?? 0
            : 0),
        backgroundColor: "#0A1E42",
      },

      headerTitleAlign: "center",

      headerLeft: () => (
        <View
          style={{
            marginLeft: 10,
            marginTop: 20,
          }}
        >
          <TouchableOpacity
            onPress={() => navigation.goBack()}
          >
            <Ionicons
              name="arrow-back"
              size={24}
              color="white"
            />
          </TouchableOpacity>
        </View>
      ),

      headerRight: () => (
        <View
          style={{
            marginRight: 10,
            marginTop: 20,
          }}
        >
          <TouchableOpacity
            onPress={() =>
              router.push({
                pathname: "/HistoireCantiques",
                params: {
                  category,
                  title: headerTitle,
                },
              })
            }
            hitSlop={{
              top: 10,
              bottom: 10,
              left: 10,
              right: 10,
            }}
            accessibilityLabel="Histoire des cantiques"
          >
            <Ionicons
              name="book-outline"
              size={20}
              color="white"
            />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, headerTitle, category]);

  // =========================================================
  // NORMALISATION DE LA RECHERCHE
  // =========================================================

  const normalize = (text: string): string => {
    let t = (text || "")
      .toLowerCase()
      .replace(/œ/g, "oe")
      .replace(/æ/g, "ae")
      .normalize("NFD")
      .replace(DIACRITICS_RE, "")
      .replace(DASHES_RE, " ")
      .replace(PUNCT_RE, "")
      .replace(MULTISPACE_RE, " ")
      .trim();

    if (normalizeMode === "creole") {
      t = t
        .replace(/\s+/g, " ")
        .replace(/\by\s+ap\b/g, "yap")
        .replace(/\bn\s+ap\b/g, "nap")
        .replace(/\bm\s+a\b/g, "ma")
        .replace(/\bm\s+ap\b/g, "map");
    }

    return t;
  };

  // =========================================================
  // FILTRAGE
  // (la recherche s'applique toujours au titre complet)
  // =========================================================

  const filteredData = useMemo(() => {
    const q = searchInput.trim();

    if (!q) return data;

    // Recherche par numéro
    if (/^\d+$/.test(q)) {
      return data.filter(
        (song) => String(song.id) === q
      );
    }

    const nq = normalize(q);

    return data.filter((song) => {
      const t = normalize(song.title || "");
      const l = normalize(song.lyrics || "");
      const a = normalize(song.author || "");

      return (
        t.includes(nq) ||
        l.includes(nq) ||
        a.includes(nq)
      );
    });
  }, [searchInput, data, normalizeMode]);

  // =========================================================
  // OUVRIR UN CHANT
  // =========================================================

  const handlePress = async (chant: Chant) => {
    // -------------------------------------------------------
    // Ajouter le chant à un service depuis Notes
    // -------------------------------------------------------

    if (fromNotes) {
      if (!serviceId || !section) {
        Alert.alert(
          "Notes",
          "Service ou section manquant."
        );
        return;
      }

      const res = await addChantToService(
        serviceId,
        section,
        {
          id: chant.id,
          title: chant.title,
          lyrics: chant.lyrics,
          category,
        }
      );

      if (!res.ok) {
        Alert.alert(
          "Erreur",
          res.error ||
            "Impossible d'ajouter ce chant."
        );
        return;
      }

      Alert.alert(
        "Ajouté",
        "Chant ajouté au service !",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );

      return;
    }

    // -------------------------------------------------------
    // Ouvrir les détails du chant
    // (le titre original, complet, est transmis)
    // -------------------------------------------------------

    router.push({
      pathname: "/ChantDetails",

      params: {
        id: String(chant.id),
        title: chant.title,
        author: chant.author || "",
        category,
        previousTitle:
          previousTitle || headerTitle,
      },
    });
  };

  // =========================================================
  // HISTOIRE DU CHANT
  // =========================================================

  const hasHistoire = (item: Chant): boolean => {
    // Histoires créoles
    if (category === "Chant d'Esperance Créole") {
      return !!getHistoireCEC(
        category,
        item.id
      );
    }

    // Histoires françaises
    if (category === "Chant d'Esperance Francais") {
      return !!getHistoire(
        category,
        item.id
      );
    }

    return false;
  };

  // =========================================================
  // SCROLL
  // =========================================================

  const handleScroll = (e: any) => {
    const offsetY =
      e.nativeEvent.contentOffset.y;

    const contentH =
      e.nativeEvent.contentSize.height;

    const layoutH =
      e.nativeEvent.layoutMeasurement.height;

    setShowUpArrow(offsetY > 100);

    setShowDownArrow(
      offsetY + layoutH < contentH - 20
    );
  };

  const scrollToTop = () => {
    flatListRef.current?.scrollToOffset({
      animated: true,
      offset: 0,
    });
  };

  const scrollToBottom = () => {
    flatListRef.current?.scrollToEnd({
      animated: true,
    });
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <View style={styles.container}>

      {/* ---------- Barre de recherche ---------- */}

      <View style={styles.searchWrapper}>
        <Ionicons
          name="search"
          size={20}
          color="#666"
          style={styles.searchIcon}
        />

        <TextInput
          placeholder="Numéro ou paroles"
          placeholderTextColor="#8a8f99"
          keyboardType={isNumericInput ? "numeric" : "default"}
          value={searchInput}
          onChangeText={setSearchInput}
          style={styles.searchInput}
          autoCapitalize="sentences"
          returnKeyType="search"
          onSubmitEditing={() =>
            filteredData.length && scrollToTop()
          }
        />

        {searchInput.length > 0 && (
          <TouchableOpacity
            onPress={() => setSearchInput("")}
            style={styles.clearButton}
            hitSlop={{
              top: 10,
              bottom: 10,
              left: 10,
              right: 10,
            }}
            accessibilityLabel="Effacer la recherche"
          >
            <Ionicons
              name="close-circle"
              size={20}
              color="#8a8f99"
            />
          </TouchableOpacity>
        )}
      </View>

      {/* ---------- Liste des chants ---------- */}

      <FlatList
        ref={flatListRef}
        data={filteredData}

        keyExtractor={(item) =>
          String(item.id)
        }

        renderItem={({ item }) => {
          const histoireDisponible =
            hasHistoire(item);

          return (
            <TouchableOpacity
              style={styles.item}
              onPress={() =>
                handlePress(item)
              }
              activeOpacity={0.85}
            >
              <View style={styles.itemRow}>

                {/* Badge numéro */}

                <View style={styles.badge}>
                  <Text
                    style={styles.badgeText}
                  >
                    {item.id}
                  </Text>
                </View>

                {/* Contenu */}

                <View style={styles.itemContent}>

                  <View
                    style={styles.itemTitleRow}
                  >
                    <Text
                      style={styles.title}
                      numberOfLines={1}
                    >
                      {displayTitle(item.title)}
                    </Text>

                    {/* Icône histoire */}

                    {histoireDisponible && (
                      <View
                        style={
                          styles.histoireIconBadge
                        }
                      >
                        <Ionicons
                          name="book-outline"
                          size={14}
                          color="#0A1E42"
                        />
                      </View>
                    )}
                  </View>

                  {/* Auteur / écrivain */}

                  {!!item.writer && (
                    <Text
                      style={styles.author}
                      numberOfLines={1}
                    >
                      Chanté par {item.writer}
                    </Text>
                  )}

                  {!!item.author && (
                    <Text
                      style={styles.author}
                      numberOfLines={1}
                    >
                      Traduit par {item.author}
                    </Text>
                  )}
                </View>

                {/* Chevron */}

                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color="#B8BDC7"
                  style={{
                    marginLeft: scale(6),
                  }}
                />

              </View>
            </TouchableOpacity>
          );
        }}

        onScroll={handleScroll}
        scrollEventThrottle={16}

        removeClippedSubviews={true}
        windowSize={10}
        maxToRenderPerBatch={10}
        initialNumToRender={12}

        contentContainerStyle={{
          paddingBottom: verticalScale(140),
        }}

        ItemSeparatorComponent={() => (
          <View
            style={{
              height: verticalScale(6),
            }}
          />
        )}

        showsVerticalScrollIndicator={false}

        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons
              name="search-outline"
              size={40}
              color="#B8BDC7"
            />

            <Text style={styles.emptyText}>
              Aucun cantique trouvé
            </Text>
          </View>
        }
      />

      {/* ---------- Bouton retour en haut ---------- */}

      {showUpArrow && (
        <TouchableOpacity
          style={[
            styles.scrollButton,
            styles.upButton,
          ]}
          onPress={scrollToTop}
          activeOpacity={0.8}
        >
          <AntDesign
            name="arrow-up"
            size={20}
            color="#fff"
          />
        </TouchableOpacity>
      )}

      {/* ---------- Bouton aller en bas ---------- */}

      {showDownArrow && (
        <TouchableOpacity
          style={[
            styles.scrollButton,
            styles.downButton,
          ]}
          onPress={scrollToBottom}
          activeOpacity={0.8}
        >
          <AntDesign
            name="arrow-down"
            size={20}
            color="#fff"
          />
        </TouchableOpacity>
      )}

    </View>
  );
};

export default SongListScreen;

// =========================================================
// STYLES
// =========================================================

const styles = StyleSheet.create({

  // ---------- Conteneur ----------

  container: {
    flex: 1,
    backgroundColor: "#dfdedcf7",
    paddingHorizontal: moderateScale(16),
    paddingTop: moderateScale(12),
  },

  // ---------- Recherche ----------

  searchWrapper: {
    position: "relative",
    justifyContent: "center",
    marginBottom: verticalScale(10),
  },

  searchIcon: {
    position: "absolute",
    left: 14,
    zIndex: 1,
  },

  searchInput: {
    paddingLeft: 42,
    paddingRight: 14,
    paddingVertical: verticalScale(12),
    borderWidth: 1,
    borderColor: "#e2e4e8",
    borderRadius: moderateScale(14),
    backgroundColor: "#ffffff",
    color: "#111",
    fontSize: scale(14),

    shadowColor: "#0A1E42",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 6,

    elevation: 2,
  },

  // ---------- Item chant ----------

  item: {
    backgroundColor: "#ffffff",
    paddingVertical: verticalScale(12),
    paddingHorizontal: moderateScale(12),

    borderRadius: moderateScale(14),

    borderLeftWidth: scale(4),
    borderLeftColor: "#0A1E42",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 6,

    elevation: 3,
  },

  itemRow: {
    flexDirection: "row",
    alignItems: "center",
  },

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
  },

  itemContent: {
    flex: 1,
  },

  itemTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(6),
  },

  title: {
    fontSize: scale(15),
    fontWeight: "600",
    color: "#0A1E42",
    flexShrink: 1,
  },

  // ---------- Icône histoire ----------

  histoireIconBadge: {
    backgroundColor: "#E8EDF7",
    borderRadius: scale(6),
    padding: scale(4),
  },

  // ---------- Auteur ----------

  author: {
    fontSize: scale(10),
    fontStyle: "italic",
    color: "#666",
    marginTop: verticalScale(3),
  },

  // ---------- Boutons scroll ----------

  scrollButton: {
    position: "absolute",
    right: scale(20),

    backgroundColor: "#0A1E42",

    borderRadius: scale(24),
    padding: scale(10),

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.25,
    shadowRadius: 5,

    elevation: 6,

    borderWidth: 1,
    borderColor:
      "rgba(255,255,255,0.15)",
  },

  upButton: {
    bottom: verticalScale(150),
  },

  downButton: {
    bottom: verticalScale(80),
  },

  // ---------- Empty state ----------

  emptyState: {
    alignItems: "center",
    justifyContent: "center",

    paddingVertical: verticalScale(60),

    gap: verticalScale(10),
  },

  emptyText: {
    color: "#8a8f99",
    fontSize: scale(14),
    fontStyle: "italic",
  },

  clearButton: {
    position: "absolute",
    right: 14,
    zIndex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});