import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { User } from "firebase/auth";
import { authService } from "@/services/authService";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface Props {
  children: ReactNode;
}

export const AuthProvider = ({ children }: Props) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = authService.onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  /**
   * Connexion Google
   * (la logique sera ajoutée dans authService à l'étape suivante)
   */
  const login = async () => {
  try {
    setLoading(true);
    await authService.login();
  } catch (error) {
    console.error("Erreur de connexion :", error);
    throw error;
  } finally {
    setLoading(false);
  }
};

const logout = async () => {
  try {
    setLoading(true);
    await authService.logout();
  } catch (error) {
    console.error("Erreur de déconnexion :", error);
    throw error;
  } finally {
    setLoading(false);
  }
};

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuthContext doit être utilisé dans AuthProvider");
  }

  return context;
};