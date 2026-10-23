import { getHistoiresCECByCategory } from "@/components/data/HistoireChantDC";
import { getHistoiresCEFByCategory } from "@/components/data/HistoireChantDF";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useNavigation } from "expo-router";
import React, { useLayoutEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Linking,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";

/* ========= Tailles de police =========
   moderateScale (et non scale) : la police grossit modérément sur tablette.
   lineHeight est TOUJOURS calculée à partir de la police, jamais fixe : c'est
   ce qui évitait le chevauchement des lignes sur grand écran. */
const FONT = {
  subtitle: moderateScale(13),
  itemTitle: moderateScale(15),
  meta: moderateScale(13),
  body: moderateScale(14),
  link: moderateScale(14),
};
const BODY_LINE_HEIGHT = Math.round(FONT.body * 1.5);

// Largeur maximale du contenu (lignes lisibles sur tablette)
const CONTENT_MAX_WIDTH = 700;

const ItemSeparator = () => <View style={{ height: verticalScale(8) }} />;

export default function HistoireCantiques() {
  const navigation = useNavigation();

  const { category, title } = useLocalSearchParams<{
    category: string;
    title: string;
  }>();

  const [openKey, setOpenKey] = useState<string | null>(null);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: "Histoire des cantiques",
      headerTitleAlign: "center",
      headerStyle: { backgroundColor: "#0A1E42" },
      headerTintColor: "white",
      headerTitleStyle: {
        fontWeight: "bold",
        fontSize: moderateScale(16),
      },
    });
  }, [navigation]);

  const items = useMemo(() => {
    if (!category) return [];

    // Histoires des chants français
    if (category === "Chant d'Esperance Francais") {
      return getHistoiresCEFByCategory(category);
    }

    // Histoires des chants créoles
    if (category === "Chant d'Esperance Créole") {
      return getHistoiresCECByCategory(category);
    }

    return [];
  }, [category]);

  const openLink = (url: string) => {
    if (!url) return;

    Linking.openURL(url).catch(() =>
      Alert.alert("Erreur", "Impossible d'ouvrir ce lien.")
    );
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#dfdedcf7",
        padding: moderateScale(16),
      }}
    >
      {/* Conteneur centré à largeur limitée (utile sur tablette) */}
      <View
        style={{
          flex: 1,
          width: "100%",
          maxWidth: CONTENT_MAX_WIDTH,
          alignSelf: "center",
        }}
      >
        {!!title && (
          <Text
            style={{
              fontSize: FONT.subtitle,
              lineHeight: Math.round(FONT.subtitle * 1.4),
              color: "#666",
              fontStyle: "italic",
              marginBottom: verticalScale(10),
              textAlign: "center",
            }}
          >
            {title}
          </Text>
        )}

        <FlatList
          data={items}
          keyExtractor={(i) => i.key}
          contentContainerStyle={{
            paddingBottom: verticalScale(40),
          }}
          ItemSeparatorComponent={ItemSeparator}
          ListEmptyComponent={
            <Text
              style={{
                textAlign: "center",
                marginTop: 40,
                color: "#666",
                fontSize: FONT.body,
              }}
            >
              Aucune histoire disponible pour le moment.
            </Text>
          }
          renderItem={({ item }) => {
            const open = openKey === item.key;

            return (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setOpenKey(open ? null : item.key)}
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                style={{
                  backgroundColor: "#fff",
                  borderRadius: moderateScale(8),
                  padding: moderateScale(14),
                  elevation: 3,
                  borderLeftWidth: scale(3),
                  borderLeftColor: "red",
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      flex: 1,
                      fontWeight: "600",
                      color: "#0A1E42",
                      fontSize: FONT.itemTitle,
                      lineHeight: Math.round(FONT.itemTitle * 1.35),
                    }}
                  >
                    {item.numero}. {item.titre}
                  </Text>

                  <Ionicons
                    name={open ? "chevron-up" : "chevron-down"}
                    size={moderateScale(20)}
                    color="#0A1E42"
                  />
                </View>

                {open && (
                  <View
                    style={{
                      marginTop: verticalScale(10),
                    }}
                  >
                    {!!item.auteur && (
                      <Text
                        style={{
                          fontStyle: "italic",
                          color: "#444",
                          fontSize: FONT.meta,
                          lineHeight: Math.round(FONT.meta * 1.4),
                        }}
                      >
                        Auteur : {item.auteur}
                      </Text>
                    )}

                    {!!item.annee && (
                      <Text
                        style={{
                          fontStyle: "italic",
                          color: "#444",
                          fontSize: FONT.meta,
                          lineHeight: Math.round(FONT.meta * 1.4),
                        }}
                      >
                        Année : {item.annee}
                      </Text>
                    )}

                    <Text
                      style={{
                        marginTop: verticalScale(8),
                        fontSize: FONT.body,
                        lineHeight: BODY_LINE_HEIGHT,
                        color: "#222",
                        textAlign: "justify",
                      }}
                    >
                      {item.texte}
                    </Text>

                    {!!item.references?.length && (
                      <View
                        style={{
                          marginTop: verticalScale(12),
                        }}
                      >
                        <Text
                          style={{
                            fontWeight: "600",
                            color: "#0A1E42",
                            marginBottom: 4,
                            fontSize: FONT.body,
                            lineHeight: Math.round(FONT.body * 1.4),
                          }}
                        >
                          Pour en savoir plus
                        </Text>

                        {item.references.map((ref, index) => (
                          <TouchableOpacity
                            key={`${ref.url}-${index}`}
                            onPress={() => openLink(ref.url)}
                            accessibilityRole="link"
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              paddingVertical: verticalScale(4),
                            }}
                          >
                            <Ionicons
                              name="link-outline"
                              size={moderateScale(16)}
                              color="#1E3A8A"
                            />

                            <Text
                              style={{
                                marginLeft: 6,
                                color: "#1E3A8A",
                                textDecorationLine: "underline",
                                fontSize: FONT.link,
                                lineHeight: Math.round(FONT.link * 1.4),
                                flexShrink: 1,
                              }}
                            >
                              {ref.label}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}
                  </View>
                )}
              </TouchableOpacity>
            );
          }}
        />
      </View>
    </View>
  );
}