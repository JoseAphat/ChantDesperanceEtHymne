import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React, { useEffect } from "react";

export default function TabLayout() {
  useEffect(() => {
    // ✅ Initialisation AdMob séparée et non bloquante
    const initAds = async () => {
      try {
        const { default: mobileAds, MaxAdContentRating } = await import(
          "react-native-google-mobile-ads"
        );

        // ✅ Exige des annonces "Tout public" (G) : exclut jeux d'argent/
        // hasard, concours/tirages au sort et autres contenus non adaptés,
        // pour rester cohérent avec le classement de contenu de l'app
        // (exigence Google Play "Politique pour les familles").
        await mobileAds().setRequestConfiguration({
          maxAdContentRating: MaxAdContentRating.G,
        });

        await mobileAds().initialize();
      } catch (error) {
        console.warn("AdMob non disponible:", error);
      }
    };
    initAds();
  }, []);

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        tabBarStyle: { backgroundColor: "#FFFFFF" },
        headerStyle: { backgroundColor: "#FFFFFF" },
        headerTintColor: "#0A1E42",
        tabBarActiveTintColor: "#0A1E42",
        tabBarInactiveTintColor: "#8FA1B8",
        tabBarLabelStyle: { fontWeight: "bold" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Chant d'esperance",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "book" : "book-outline"} size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="SongSearch"
        options={{
          title: "Recherche par Index",
          tabBarIcon: ({ color }) => (
            <Ionicons name="search-sharp" size={24} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
