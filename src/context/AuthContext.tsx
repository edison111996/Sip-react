// src/context/AuthContext.tsx
import { createContext, useContext, useState, useEffect, useCallback, useRef, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import tokenService from '../lib/tokenService';
import { permissionsCacheService } from '../services/permissionsCacheService';
import type { AuthContextType, AuthUser } from "../interfaces/auth";

// API URL configuration
const API_URL = import.meta.env.VITE_API_URL || "https://localhost:7043/api";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRenewing, setIsRenewing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  // Prevenir refresh duplicados
  const isRefreshingRef = useRef(false);
  const refreshPromiseRef = useRef<Promise<boolean> | null>(null);

  // Decodificar y guardar token
  const setAuthData = useCallback((token: string) => {
    try {
      const decoded = jwtDecode<AuthUser>(token);
      
      const now = Date.now() / 1000;
      if (decoded.exp && decoded.exp < now) {
        console.warn("⚠️ Token ya expirado");
        return false;
      }

  // Guarda en memoria (no en storage) para reducir exposición a XSS
  tokenService.setAccessToken(token);
  setAccessToken(token);
      setUser(decoded);
      setError(null);
      
      const expiresIn = decoded.exp! - now;
      console.log(`✅ Token válido por ${Math.floor(expiresIn / 60)} minutos`);
      
      return true;
    } catch (err) {
      console.error("❌ Error decodificando token:", err);
      return false;
    }
  }, []);

  // Limpiar sesión
  const clearAuthData = useCallback(() => {
    tokenService.clearAccessToken();
    setUser(null);
    setAccessToken(null);
    setError(null);
    
    // Limpiar cache de permisos
    permissionsCacheService.clearAllCache();
  }, []);

  // Refresh token con lock
  const refreshToken = useCallback(async (): Promise<boolean> => {
    if (isRefreshingRef.current && refreshPromiseRef.current) {
      console.log("⏳ Refresh en progreso...");
      return refreshPromiseRef.current;
    }

    isRefreshingRef.current = true;
    setIsRenewing(true);

    const refreshPromise = (async () => {
      try {
        console.log("🔄 Renovando token...");
        
        const response = await fetch(`${API_URL}/Auth/refresh-token`, {
          method: "POST",
          credentials: "include",
        });

        if (response.ok) {
          const data = await response.json();
          const success = setAuthData(data.accessToken);
          console.log(success ? "✅ Token renovado" : "❌ Token inválido");
          return success;
        }
        
        console.log("❌ Refresh falló:", response.status);
        clearAuthData();
        return false;
      } catch (err) {
        console.error("❌ Error en refresh:", err);
        clearAuthData();
        return false;
      } finally {
        setTimeout(() => {
          isRefreshingRef.current = false;
          refreshPromiseRef.current = null;
          setIsRenewing(false);
        }, 500);
      }
    })();

    refreshPromiseRef.current = refreshPromise;
    return refreshPromise;
  }, [setAuthData, clearAuthData]);

  // Verificar sesión al cargar (F5)
  useEffect(() => {
    let isMounted = true;

    const checkSession = async () => {
      console.log("🔍 Verificando sesión existente...");
      
      // Intentamos refresh con la cookie HttpOnly
      const success = await refreshToken();
      
      if (isMounted) {
        if (success) {
          console.log("✅ Sesión restaurada exitosamente");
        } else {
          console.log("ℹ️ No hay sesión activa");
        }
        setIsLoading(false);
      }
    };

    checkSession();

    return () => {
      isMounted = false;
    };
  }, [refreshToken]); // ✅ Agregada dependencia

  // Auto-refresh antes de expirar
  useEffect(() => {
    if (!accessToken || !user?.exp) return;

    const now = Date.now() / 1000;
    const expiresIn = user.exp - now;
    
    if (expiresIn <= 0) {
      console.warn("⚠️ Token expirado");
      logout();
      return;
    }

    // Refresca 2 minutos antes de expirar
    const refreshTime = Math.max(expiresIn - 120, expiresIn / 2);
    const refreshMs = refreshTime * 1000;

    console.log(`⏰ Auto-refresh en ${Math.floor(refreshTime / 60)} min`);

    const timeoutId = setTimeout(() => {
      console.log("🔄 Ejecutando auto-refresh");
      refreshToken();
    }, refreshMs);

    return () => clearTimeout(timeoutId);
  }, [accessToken, user, refreshToken]);

  // LOGIN
  const login = async (username: string, password: string): Promise<boolean> => {
    if (!username?.trim() || !password?.trim()) {
      setError("Usuario y contraseña requeridos");
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/Auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username: username.trim(), password }),
      });
 
      const data = await response.json();

      if (!response.ok) {
        // Mensajes específicos según el código de respuesta
        let errorMessage = "Error al iniciar sesión";
        
        switch (response.status) {
          case 400:
            errorMessage = data.message || "Datos de inicio de sesión inválidos";
            break;
          case 401:
            errorMessage = "Usuario o contraseña incorrectos";
            break;
          case 404:
            errorMessage = "Usuario no encontrado";
            break;
          case 500:
            errorMessage = "Error del servidor. Intenta más tarde";
            break;
          default:
            errorMessage = data.message || "Error desconocido";
        }
        
        throw new Error(errorMessage);
      }

      if (setAuthData(data.accessToken)) {
        navigate("/");
        return true;
      }

      return false;
    } catch (err: any) {
      // Si es un error de red (sin respuesta del servidor)
      const errorMessage = err.message || "Error de conexión. Verifica tu red";
      setError(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // LOGOUT
  const logout = async () => {
    try {
      await fetch(`${API_URL}/Auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (err) {
      console.error("Error al cerrar sesión:", err);
    }

    clearAuthData();
    navigate("/login", { replace: true });
  };

  const clearError = () => setError(null);

  const value: AuthContextType = {
    user,
    accessToken,
    isLoading,
    isRenewing,
    error,
    login,
    logout,
    refreshToken,
    clearError,
    isAuthenticated: !!user,
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Verificando sesión...</p>
        </div>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return context;
}