import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { moderateScale, scale } from "react-native-size-matters";
import useFavorites from "@/hooks/useFavorites";
import AdBanner from '@/components/AdBanner';
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
interface FavoriteSong {
  id: string;
  title: string;
  lyrics: string;
  category: string;
  type?: string;
  originalId?: string;
}

const FavoritesScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id, title, lyrics, category, type } = useLocalSearchParams();
  const { getFavorites } = useFavorites();
  const [favoritesFromChantsDetails, setFavoritesFromChantsDetails] = useState<FavoriteSong[]>([]);
  const [selectedSongs, setSelectedSongs] = useState<string[]>([]);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [searchText, setSearchText] = useState("");
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const navigation = useNavigation();

  // ✅ Charger le thème sauvegardé
  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem("appTheme");
        if (savedTheme === "dark" || savedTheme === "light") {
          setTheme(savedTheme);
        }
      } catch (error) {
        console.error("Erreur lors du chargement du thème:", error);
      }
    };
    loadTheme();
  }, []);

  // ✅ Configuration du header avec design amélioré
  useEffect(() => {
    navigation.setOptions({
      title: "Mes favoris",
      headerTitleStyle: {
        color: "white",
        fontSize: 18,
        fontWeight: "bold",
        paddingTop: 60,
        paddingBottom: 40,
      },
      headerStyle: {
        height: 200 + (Platform.OS === "android" ? (StatusBar.currentHeight ?? 0) : 10),
        backgroundColor: "#0A1E42",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
      },
      headerTitleAlign: "center",
      headerRight: () => (
        <View style={{
          marginRight: 10,
          marginTop: 60,
        }}>
          <TouchableOpacity
            onPress={() => setIsSelectionMode(!isSelectionMode)}
            style={{ 
              padding: 4,
              bottom: 25
            }}
          >
            <Ionicons 
              name={isSelectionMode ? "close" : "checkmark-circle-outline"} 
              size={24} 
              color="white" 
            />
          </TouchableOpacity>
        </View>
      ),
      headerLeft: () => (
        <View
          style={{
            marginLeft: 10,
            marginTop: 0,  
          }}
        >
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
        </View>
      ),
    });

    if (id && title) {
      if (category) {
        const songId = Array.isArray(id) ? id[0] : id;
        const songTitle = Array.isArray(title) ? title[0] : title;
        const songLyrics = Array.isArray(lyrics) ? lyrics[0] : lyrics || '';
        const songCategory = Array.isArray(category) ? category[0] : category;
        const songType = Array.isArray(type) ? type[0] : type || '';

        setFavoritesFromChantsDetails((prev) =>
          prev.some((song) => song.id === songId)
            ? prev
            : [...prev, { 
                id: songId, 
                title: songTitle, 
                lyrics: songLyrics, 
                category: songCategory,
                type: songType
              }]
        );
      }
    }
  }, [id, title, category, lyrics, type, navigation, isSelectionMode]);

  // ✅ Fonction pour récupérer les favoris
  const fetchFavorites = async () => {
    try {
      const existingFavorites: FavoriteSong[] = await getFavorites();
      if (existingFavorites) {
        const chantsDetails = existingFavorites.filter(
          (item) =>
            item.category &&
            !existingFavorites.some((fav) => fav.id === item.id && fav.type) 
        );
        setFavoritesFromChantsDetails(chantsDetails.reverse());
      }
    } catch (error) {
      console.error("Erreur lors de la récupération des favoris :", error);
    }
  };

  // ✅ Appel initial de fetchFavorites
  useEffect(() => {
    fetchFavorites();
  }, []);

  const handleRemoveSelected = async () => {
    try {
      console.log("Chansons sélectionnées pour suppression:", selectedSongs);

      for (const id of selectedSongs) {
        await removeFavorite(id);
        console.log(`Favori avec ID ${id} supprimé de la source persistante`);
      }

      const updatedChantsList = favoritesFromChantsDetails.filter(
        (song) => !selectedSongs.includes(song.id)
      );

      setFavoritesFromChantsDetails([...updatedChantsList]);
      setSelectedSongs([]);
      setIsSelectionMode(false);
      console.log("Sélection réinitialisée");
    } catch (error) {
      console.error("Erreur lors de la suppression des favoris :", error);
    }
  };

  const toggleSelection = (songId: string) => {
    if (!isSelectionMode) {
      setIsSelectionMode(true);
    }
    setSelectedSongs((prevSelected) =>
      prevSelected.includes(songId)
        ? prevSelected.filter((id) => id !== songId)
        : [...prevSelected, songId]
    );
  };

  const removeFavorite = async (id: string) => {
    try {
      const favorites = await AsyncStorage.getItem("favorites");
      const parsedFavorites: FavoriteSong[] = favorites ? JSON.parse(favorites) : [];
      const updatedFavorites = parsedFavorites.filter((item) => item.id !== id);

      await AsyncStorage.setItem("favorites", JSON.stringify(updatedFavorites));
      console.log(`Favori avec ID ${id} supprimé`);
    } catch (error) {
      console.error("Erreur lors de la suppression du favori :", error);
    }
  };

  // ✅ Fonction de recherche
  const filteredFavorites = favoritesFromChantsDetails.filter(song =>
    song.title.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
  <LinearGradient
    colors={theme === "dark" ? ["#121212", "#1a1a2e"] : ["#f5f6fa", "#e9ecf3"]}
    style={staticStyles.container}
  >
    <AdBanner />

    {/* Barre de recherche épurée, en pilule */}
    <View style={[
      staticStyles.searchContainer,
      { backgroundColor: theme === "dark" ? "#1e1e1e" : "#ffffff" }
    ]}>
      <Ionicons name="search" size={18} color={theme === "dark" ? "#888" : "#a0a4ad"} />
      <TextInput
        style={[staticStyles.searchInput, { color: theme === "dark" ? "#fff" : "#2c3e50" }]}
        placeholder="Rechercher dans mes favoris..."
        placeholderTextColor={theme === "dark" ? "#666" : "#b0b4bd"}
        value={searchText}
        onChangeText={setSearchText}
      />
      {searchText.length > 0 && (
        <TouchableOpacity onPress={() => setSearchText("")}>
          <Ionicons name="close-circle" size={18} color={theme === "dark" ? "#888" : "#a0a4ad"} />
        </TouchableOpacity>
      )}
    </View>

    {/* Statistiques minimalistes, sans boîte */}
    {filteredFavorites.length > 0 && (
      <View style={staticStyles.statsRow}>
        <Text style={[staticStyles.statsText, { color: theme === "dark" ? "#999" : "#8a8f99" }]}>
          {filteredFavorites.length} chant{filteredFavorites.length > 1 ? 's' : ''} favori{filteredFavorites.length > 1 ? 's' : ''}
        </Text>
        {isSelectionMode && (
          <Text style={[staticStyles.statsTextAccent]}>
            {selectedSongs.length} sélectionné{selectedSongs.length > 1 ? 's' : ''}
          </Text>
        )}
      </View>
    )}

    <ScrollView contentContainerStyle={staticStyles.scrollViewContent}>
      {filteredFavorites.length > 0 ? (
        filteredFavorites.map((song, index) => (
          <TouchableOpacity
            key={index}
            activeOpacity={0.7}
            onPress={() => {
              if (isSelectionMode) {
                toggleSelection(song.id);
              } else {
                router.push({
                  pathname: "/ChantDetails" as any,
                  params: { id: song.originalId || song.id, category: song.category, title: song.title },
                });
              }
            }}
            onLongPress={() => toggleSelection(song.id)}
            style={[
              staticStyles.favoriteItem,
              { backgroundColor: theme === "dark" ? "#1e1e1e" : "#ffffff" },
              selectedSongs.includes(song.id) && staticStyles.favoriteItemSelected
            ]}
          >
            <LinearGradient
              colors={["#1E3A8A", "#0A1E42"]}
              style={staticStyles.iconBadge}
            >
              <Ionicons name="musical-notes" size={16} color="#fff" />
            </LinearGradient>

            <View style={staticStyles.songDetails}>
              <Text
                style={[staticStyles.songTitle, { color: theme === "dark" ? "#fff" : "#1a1a2e" }]}
                numberOfLines={1}
              >
                {song.title}
              </Text>
              <View style={[
                staticStyles.categoryPill,
                { backgroundColor: theme === "dark" ? "#2a2a3d" : "#eef0f7" }
              ]}>
                <Text style={[staticStyles.categoryPillText, { color: theme === "dark" ? "#aab" : "#5a5f6d" }]}>
                  {song.category}
                </Text>
              </View>
            </View>

            <TouchableOpacity onPress={() => toggleSelection(song.id)} style={staticStyles.selectionButton}>
              {isSelectionMode ? (
                <Ionicons
                  name={selectedSongs.includes(song.id) ? "checkbox" : "square-outline"}
                  size={24}
                  color={selectedSongs.includes(song.id) ? "#0A1E42" : theme === "dark" ? "#888" : "#c4c8d0"}
                />
              ) : (
                <Ionicons name="heart" size={20} color="#e74c3c" />
              )}
            </TouchableOpacity>
          </TouchableOpacity>
        ))
      ) : favoritesFromChantsDetails.length === 0 ? (
        <View style={staticStyles.emptyContainer}>
          <Ionicons name="heart-outline" size={72} color={theme === "dark" ? "#3a3a4a" : "#d5d8e0"} style={staticStyles.emptyIcon} />
          <Text style={[staticStyles.noFavoritesText, { color: theme === "dark" ? "#999" : "#8a8f99" }]}>
            Aucun favori pour le moment
          </Text>
          <Text style={[staticStyles.noFavoritesSubtext, { color: theme === "dark" ? "#777" : "#adb1ba" }]}>
            Ajoutez vos chants préférés en appuyant sur l&apos;étoile dans les détails du chant.
          </Text>
        </View>
      ) : (
        <View style={staticStyles.emptyContainer}>
          <Ionicons name="search" size={56} color={theme === "dark" ? "#3a3a4a" : "#d5d8e0"} style={staticStyles.emptyIcon} />
          <Text style={[staticStyles.noFavoritesText, { color: theme === "dark" ? "#999" : "#8a8f99" }]}>
            Aucun résultat trouvé
          </Text>
          <Text style={[staticStyles.noFavoritesSubtext, { color: theme === "dark" ? "#777" : "#adb1ba" }]}>
            Essayez avec d&apos;autres mots-clés
          </Text>
        </View>
      )}
    </ScrollView>

    {selectedSongs.length > 0 && (
      <View style={[staticStyles.deleteButtonWrapper, { bottom: insets.bottom + 20 }]}>
        <TouchableOpacity onPress={handleRemoveSelected} activeOpacity={0.85}>
          <LinearGradient colors={["#1E3A8A", "#0A1E42"]} style={staticStyles.deleteButton}>
            <Ionicons name="trash-outline" size={18} color="white" style={{ marginRight: 8 }} />
            <Text style={staticStyles.deleteButtonText}>
              Supprimer {selectedSongs.length} sélection{selectedSongs.length > 1 ? 's' : ''}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    )}
  </LinearGradient>
);
};
 const staticStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  statsText: {
    fontSize: 13,
    fontWeight: "500",
    letterSpacing: 0.2,
  },
  statsTextAccent: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0A1E42",
  },
  scrollViewContent: {
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  favoriteItem: {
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
  },
  favoriteItemSelected: {
    borderWidth: 1.5,
    borderColor: "#0A1E42",
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  songDetails: {
    flex: 1,
  },
  songTitle: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 6,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  categoryPill: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  categoryPillText: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  selectionButton: {
    padding: 6,
    marginLeft: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
    paddingTop: 80,
  },
  emptyIcon: {
    marginBottom: 20,
  },
  noFavoritesText: {
    fontSize: 18,
    textAlign: "center",
    fontWeight: "600",
    marginBottom: 8,
  },
  noFavoritesSubtext: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
  },
  deleteButtonWrapper: {
    position: "absolute",
    left: 20,
    right: 20,
    borderRadius: 14,
    shadowColor: "#0A1E42",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  deleteButton: {
    paddingVertical: 16,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteButtonText: {
    color: "white",
    fontSize: 15,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
});
export default FavoritesScreen;
