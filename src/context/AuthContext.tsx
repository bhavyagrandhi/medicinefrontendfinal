import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import api from "@/services/api";

interface User {
  email: string;
  role: "ADMIN" | "USER";
  name?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>; // ✅ added
  logout: () => void;
  isLoading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// JWT decoder
function decodeJWT(token: string): Record<string, any> {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch {
    return {};
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem("token");

    if (storedToken) {
      const decoded = decodeJWT(storedToken);

      if (decoded) {
        const userData: User = {
          email: decoded.email || decoded.sub,
          role: decoded.role,
          name: decoded.name,
        };

        setToken(storedToken);
        setUser(userData);
      } else {
        localStorage.removeItem("token");
      }
    }

    setIsLoading(false);
  }, []);

  // ✅ LOGIN
  const login = useCallback(async (email: string, password: string) => {
    const response = await api.post("/auth/login", { email, password });

    const jwt =
      response.data.token ||
      response.data.jwt ||
      response.data.accessToken;

    if (!jwt) {
      throw new Error("Token not received from backend");
    }

    const decoded = decodeJWT(jwt);

    if (!decoded.role) {
      throw new Error("Role missing in JWT");
    }

    const userData: User = {
      email: decoded.email || decoded.sub || email,
      role: decoded.role,
      name: decoded.name,
    };

    localStorage.setItem("token", jwt);

    setToken(jwt);
    setUser(userData);
  }, []);

  // ✅ REGISTER (NEW)
  const register = useCallback(
    async (name: string, email: string, password: string) => {
      await api.post("/auth/register", {
        name,
        email,
        password,
        role: "USER", // default role
      });
    },
    []
  );

  // ✅ LOGOUT
  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        register, // ✅ added
        logout,
        isLoading,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context)
    throw new Error("useAuth must be used within AuthProvider");
  return context;
};