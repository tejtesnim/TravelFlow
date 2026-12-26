import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import authService from "../services/authService.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(null);

  const [token, setToken] = useState(
    localStorage.getItem("token")
  );

  const [loading, setLoading] = useState(true);

  // Restaurer la session au demarrage
  useEffect(() => {

    const initializeAuth = async () => {

      const savedToken = localStorage.getItem("token");

      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {

        const profile = await authService.getProfile();

        setUser(profile);
        setToken(savedToken);

        localStorage.setItem(
          "user",
          JSON.stringify(profile)
        );

      } catch (error) {

        authService.logout();

        setUser(null);
        setToken(null);

      } finally {

        setLoading(false);
      }
    };

    initializeAuth();

  }, []);

  // Enregistrer la session
  const saveSession = (data) => {

    localStorage.setItem("token", data.token);

    localStorage.setItem(
      "user",
      JSON.stringify(data.user)
    );

    setToken(data.token);
    setUser(data.user);

    return data.user;
  };

  // Connexion
  const login = async (email, password) => {

    const data = await authService.login({
      email,
      password,
    });

    return saveSession(data);
  };

  // Inscription
  const register = async (fullName, email, password) => {

    const data = await authService.register({
      fullName,
      email,
      password,
    });

    return saveSession(data);
  };

  // Deconnexion
  const logout = () => {

    authService.logout();

    setUser(null);
    setToken(null);
  };

  // Actualiser le profil
  const refreshProfile = async () => {

    const profile = await authService.getProfile();

    setUser(profile);

    localStorage.setItem(
      "user",
      JSON.stringify(profile)
    );

    return profile;
  };

  // Verification de l'authentification
  const isAuthenticated = Boolean(token && user);

  // Verification des roles
  const isAdmin = user?.role === "ADMIN";

  const isUser = user?.role === "USER";

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        isAdmin,
        isUser,
        login,
        register,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Hook personnalise
export const useAuth = () => {

  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth doit etre utilise dans AuthProvider"
    );
  }

  return context;
};

export default AuthContext;