import React from "react";
import { View } from "react-native";
import SongListScreen from "../components/SongListScreen";
import VCreole from "@/data/VersionCreole";
import AdBanner from '@/components/AdBanner';

export default function HymneEtLouange() {
  return (
    <View style={{ flex: 1 }}>
      <AdBanner />
      <SongListScreen
        data={VCreole}
        headerTitle="CEF Version Creole"
        category="CEF Version Creole"
        previousTitle="CEF Version Creole"
      />
    </View>
  );
}
