import React from "react";
import SongListScreen from "../components/SongListScreen";
import AdBanner from "@/components/AdBanner";
import { View } from "react-native";
import SurLesAiles from "@/data/AilesFoi";

export default function Ailes_de_la_foi() {
  return (
    <View style={{ flex: 1 }}>
      <AdBanner />
      <SongListScreen
        data={SurLesAiles}
        headerTitle="Ailes de la Foi"
        category="Ailes de la Foi"
        previousTitle="Ailes de la Foi"
      />
  </View>
  );
}
