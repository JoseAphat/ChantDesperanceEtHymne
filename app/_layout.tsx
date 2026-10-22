import { useColorScheme } from '@/hooks/useColorScheme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@/context/AuthContext';
import { useAuth } from '@/hooks/useAuth';

/**
 * Redirige vers l'écran de connexion au lancement uniquement si le compte
 * n'a jamais été configuré sur ce téléphone.
 *
 * Le drapeau "@auth_done" est lu localement (AsyncStorage, sans réseau) :
 * si le compte est déjà configuré, on n'attend pas Firebase et l'écran
 * d'accueil s'affiche immédiatement, même hors connexion.
 *
 * Important : ce composant ne démonte JAMAIS ses enfants (le Stack de
 * navigation). Le démonter/remonter recrée l'écran courant depuis zéro,
 * ce qui déclenche une animation de transition parasite à chaque
 * changement d'état d'authentification (par ex. lors d'un rafraîchissement
 * silencieux du token Firebase).
 */
function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  // null = lecture en cours, true = compte déjà configuré, false = jamais configuré
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [checked, setChecked] = useState(false);

  // Lecture locale quasi instantanée, sans réseau
  useEffect(() => {
    AsyncStorage.getItem('@auth_done')
      .then((v) => setConfigured(v === 'true'))
      .catch(() => setConfigured(false));
  }, []);

  useEffect(() => {
    if (configured === null || checked) return;

    // Compte déjà configuré : on n'attend pas Firebase, on n'affiche jamais le login
    if (configured) {
      setChecked(true);
      return;
    }

    // Jamais configuré : on attend Firebase une seule fois
    if (loading) return;
    setChecked(true);
    if (user) {
      // Utilisateur déjà connecté avant cette mise à jour : on le mémorise
      AsyncStorage.setItem('@auth_done', 'true').catch(() => {});
    } else {
      router.replace('/login');
    }
  }, [configured, loading, user, checked]);

  return (
    <>
      {children}
      {/* Voile affiché uniquement le temps de la lecture locale (quelques
          millisecondes). Superposé, il ne démonte jamais le Stack en dessous. */}
      {!checked && (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: '#0A1E42',
          }}
        />
      )}
    </>
  );
}

export default function RootLayout() {
  useEffect(() => {
    const activateKeepAwake = async () => {
      try {
        const { activateKeepAwakeAsync } = await import('expo-keep-awake');
        await activateKeepAwakeAsync();
      } catch (e) {
        console.warn("KeepAwake non disponible:", e);
      }
    };
    activateKeepAwake();
  }, []);

  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  if (!loaded) return null;

  const statusBarStyle = colorScheme === 'dark' ? 'light' : 'dark';

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <AuthGate>
            <Stack
              screenOptions={{
                animation: 'fade',
              }}
            >
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="login" options={{ headerShown: false }} />
              <Stack.Screen name="+not-found" />
            </Stack>
          </AuthGate>
          <StatusBar style={statusBarStyle} />
        </ThemeProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
