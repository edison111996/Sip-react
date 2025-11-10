import React from 'react';
import { usePermissions } from '../../hooks/usePermissions';

interface ProtectedMenuItemProps {
  children: React.ReactNode;
  requiredPermissions?: string[]; // Permisos requeridos (ej: ["usuarios.view"])
  requiredModule?: string; // Módulo requerido (ej: "Usuarios")
  requireAll?: boolean; // Si es true, requiere TODOS los permisos; si es false, requiere al menos UNO
  fallback?: React.ReactNode; // Componente a mostrar si no tiene acceso (opcional)
}

/**
 * Componente para ocultar elementos del menú si el usuario no tiene permisos
 * Similar a RequirePermission pero diseñado específicamente para menús
 */
export const ProtectedMenuItem: React.FC<ProtectedMenuItemProps> = ({
  children,
  requiredPermissions = [],
  requiredModule,
  requireAll = false,
  fallback = null,
}) => {
  const { hasModuleAccess, hasAnyPermission, hasAllPermissions, loading } = usePermissions();

  // Si está cargando, no mostrar nada para evitar parpadeos
  if (loading) {
    return null;
  }

  // Verificar acceso al módulo si se especificó
  if (requiredModule && !hasModuleAccess(requiredModule)) {
    return <>{fallback}</>;
  }

  // Si no se especificaron permisos, solo verificar el módulo
  if (requiredPermissions.length === 0) {
    return <>{children}</>;
  }

  // Verificar permisos
  let hasAccess = false;

  if (requireAll) {
    // Requiere TODOS los permisos
    hasAccess = hasAllPermissions(requiredPermissions);
  } else {
    // Requiere AL MENOS UNO de los permisos
    hasAccess = hasAnyPermission(requiredPermissions);
  }

  // Si no tiene acceso, retornar el fallback (normalmente null para ocultar)
  if (!hasAccess) {
    return <>{fallback}</>;
  }

  // Si tiene acceso, mostrar el contenido
  return <>{children}</>;
};
