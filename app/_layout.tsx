import { useColorScheme } from '@/hooks/useColorScheme';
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
 * Redirige vers l'écran de connexion au lancement si l'utilisateur
 * n'est pas encore connecté. L'utilisateur garde la possibilité de
 * continuer hors connexion depuis l'écran de login lui-même.
 *
 * Important : ce composant ne démonte JAMAIS ses enfants (le Stack de
 * navigation). Le démonter/remonter recrée l'écran courant depuis zéro,
 * ce qui déclenche une animation de transition parasite à chaque
 * changement d'état d'authentification (par ex. lors d'un rafraîchissement
 * silencieux du token Firebase).
 */
function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!loading && !checked) {
      setChecked(true);
      if (!user) {
        router.replace('/login');
      }
    }
  }, [loading, user, checked]);

  return (
    <>
      {children}
      {/* Voile de chargement au tout premier lancement seulement, le temps
          de savoir s'il faut rediriger vers /login. Superposé, il ne
          démonte jamais le Stack en dessous. */}
      {(loading || !checked) && (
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
                animation: 'none',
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