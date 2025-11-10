import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

/**
 * Hook para obtener y verificar los roles del usuario autenticado
 */
export function useUserRoles() {
  const { user, isAuthenticated } = useAuth();
  const [isLoadingRoles, setIsLoadingRoles] = useState(true);

  // Simula carga inicial
  useEffect(() => {
    if (!isAuthenticated) {
      setIsLoadingRoles(false);
      return;
    }

    // Pequeño delay para simular carga (puedes removerlo si no lo necesitas)
    const timer = setTimeout(() => {
      setIsLoadingRoles(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [isAuthenticated]);

  /**
   * Verifica si el usuario tiene un rol específico
   */
  const hasRole = (roleName: string): boolean => {
    if (!user || !isAuthenticated) {
      return false;
    }

    // El rol viene directamente del token JWT
    return user.role === roleName;
  };

  /**
   * Verifica si el usuario tiene al menos uno de los roles proporcionados
   */
  const hasAnyRole = (roleNames: string[]): boolean => {
    if (!user || !isAuthenticated || !user.role) {
      return false;
    }

    return roleNames.includes(user.role);
  };

  /**
   * Obtiene el rol actual del usuario
   */
  const getCurrentRole = (): string | null => {
    return user?.role || null;
  };

  return {
    hasRole,
    hasAnyRole,
    getCurrentRole,
    isLoadingRoles,
    userRole: user?.role || null,
    isAuthenticated,
  };
}