import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
  Animated,
} from "react-native";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "@/hooks/useAuth";
import { LinearGradient } from "expo-linear-gradient";
import Ionicons from "@expo/vector-icons/Ionicons";
import Svg, { Path } from "react-native-svg";

/**
 * Logo Google officiel (le "G" multicolore), dessiné en SVG natif.
 * Contrairement à une image distante, il s'affiche toujours, instantanément,
 * et reste net sur tous les écrans.
 */
const GoogleLogo = ({ size = 22 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    <Path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <Path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
    />
    <Path
      fill="#FBBC05"
      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
    />
    <Path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
  </Svg>
);

export default function LoginScreen() {
  const { login, loading } = useAuth();
  const [signingIn, setSigningIn] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 700,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleGoogleLogin = async () => {
    setSigningIn(true);
    try {
      await login();
      // Mémorise que la configuration du compte est terminée :
      // l'écran de connexion ne sera plus affiché aux prochains lancements.
      await AsyncStorage.setItem("@auth_done", "true");
      router.replace("/");
      // Pas de setSigningIn(false) ici : on garde le voile affiché
      // jusqu'à ce que la navigation démonte cet écran, pour éviter
      // tout flash de retour sur la page de connexion.
    } catch (error) {
      console.error(error);
      setSigningIn(false);
      Alert.alert(
        "Connexion impossible",
        "Une erreur est survenue lors de la connexion Google."
      );
    }
  };

  const continueOffline = () => {
    router.replace("/");
  };

  return (
    <LinearGradient
      colors={["#0A1E42", "#1E3A8A", "#0A1E42"]}
      style={styles.container}
    >
      {/* Cercles décoratifs */}
      <View style={styles.decoCircle1} />
      <View style={styles.decoCircle2} />

      <Animated.View
        style={[
          styles.content,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        <View style={styles.logoContainer}>
          <View style={styles.logoGlow} />
          <Image
            source={require("../assets/images/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <View style={styles.badgeContainer}>
            <Text style={styles.badgeText}>Version 2.0</Text>
          </View>
        </View>

        <Text style={styles.title}>Chants d'Espérance</Text>
        <Text style={styles.titleAccent}>& Hymne</Text>

        <View style={styles.divider} />

        <Text style={styles.subtitle}>
          Retrouvez automatiquement vos favoris, vos notes et vos cultes sur
          tous vos appareils grâce à votre compte Google.
        </Text>

        {/* Carte regroupant les actions de connexion */}
        <View style={styles.card}>
          <TouchableOpacity
            style={styles.googleButton}
            onPress={handleGoogleLogin}
            disabled={loading || signingIn}
            activeOpacity={0.85}
          >
            {loading || signingIn ? (
              <ActivityIndicator color="#4285F4" size="small" />
            ) : (
              <>
                <View style={styles.googleLogoWrapper}>
                  <GoogleLogo size={20} />
                </View>
                <Text style={styles.googleText}>Continuer avec Google</Text>
              </>
            )}
          </TouchableOpacity>

          <View style={styles.separatorRow}>
            <View style={styles.separatorLine} />
            <Text style={styles.separatorText}>ou</Text>
            <View style={styles.separatorLine} />
          </View>

          <TouchableOpacity
            style={styles.offlineButton}
            onPress={continueOffline}
            activeOpacity={0.7}
          >
            <Ionicons name="cloud-offline-outline" size={20} color="#dce0ea" />
            <Text style={styles.offlineText}>Continuer hors connexion</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footerText}>
          En continuant, vous acceptez nos conditions d'utilisation
        </Text>
      </Animated.View>

      {/* Voile de transition affiché pendant la connexion Google.
          Masque le flash naturel de retour sur cet écran lorsque
          l'activité native du sélecteur de compte se ferme, le temps
          que la navigation vers l'index s'exécute. */}
      {signingIn && (
        <View pointerEvents="none" style={styles.signingInOverlay}>
          <ActivityIndicator color="#FFFFFF" size="large" />
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  decoCircle1: {
    position: "absolute",
    top: -80,
    right: -60,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: "#3B82F6",
    opacity: 0.15,
  },

  decoCircle2: {
    position: "absolute",
    bottom: -100,
    left: -90,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "#F59E0B",
    opacity: 0.1,
  },

  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
    paddingTop: 40,
    width: "100%",
  },

  logoContainer: {
    position: "relative",
    marginBottom: 24,
    alignItems: "center",
    justifyContent: "center",
  },

  logoGlow: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "#FFFFFF",
    opacity: 0.08,
  },

  logo: {
    width: 128,
    height: 128,
    borderRadius: 28,
    backgroundColor: "#fff",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.25,
        shadowRadius: 24,
      },
      android: {
        elevation: 12,
      },
    }),
  },

  badgeContainer: {
    position: "absolute",
    top: -6,
    right: -14,
    backgroundColor: "#F59E0B",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#0A1E42",
  },

  badgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "bold",
  },

  title: {
    fontSize: 30,
    fontWeight: "800",
    textAlign: "center",
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },

  titleAccent: {
    fontSize: 30,
    fontWeight: "800",
    textAlign: "center",
    color: "#93C5FD",
    letterSpacing: -0.5,
    marginBottom: 14,
  },

  divider: {
    width: 56,
    height: 4,
    backgroundColor: "#F59E0B",
    borderRadius: 2,
    marginBottom: 18,
  },

  subtitle: {
    textAlign: "center",
    fontSize: 15,
    color: "rgba(255,255,255,0.75)",
    marginBottom: 32,
    lineHeight: 23,
    maxWidth: 320,
  },

  card: {
    width: "100%",
    padding: 20,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 20,
      },
      android: {},
    }),
  },

  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    backgroundColor: "#FFFFFF",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: "#DADCE0",
  },

  googleLogoWrapper: {
    marginRight: 12,
  },

  googleText: {
    color: "#3C4043",
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 0.2,
  },

  separatorRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 16,
  },

  separatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E2E8F0",
  },

  separatorText: {
    marginHorizontal: 12,
    fontSize: 12,
    color: "#94A3B8",
    fontWeight: "600",
  },

  offlineButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 14,
    backgroundColor: "rgba(30, 58, 138, 0.06)",
  },

  offlineText: {
    color: "#DADCE0",
    fontSize: 15,
    fontWeight: "600",
    marginLeft: 8,
  },

  footerText: {
    marginTop: 28,
    textAlign: "center",
    fontSize: 12,
    color: "rgba(255,255,255,0.5)",
    maxWidth: 280,
    lineHeight: 18,
  },

  signingInOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#0A1E42",
    alignItems: "center",
    justifyContent: "center",
  },
});