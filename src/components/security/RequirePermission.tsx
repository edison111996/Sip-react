import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { usePermissions } from '../../hooks/usePermissions';
import LoadingSpinner from '../ui/LoadingSpinner';

interface RequirePermissionProps {
  children: ReactNode;
  permission?: string;
  permissions?: string[];
  module?: string;
  requireAll?: boolean; // Si es true, requiere todos los permisos; si es false, requiere al menos uno
  fallback?: ReactNode;
}


export function RequirePermission({
  children,
  permission,
  permissions,
  module,
  requireAll = false,
  fallback
}: RequirePermissionProps) {
  const {
    hasPermission,
    hasModuleAccess,
    hasAnyPermission,
    hasAllPermissions,
    loading
  } = usePermissions();

  if (loading) {
    return <LoadingSpinner />;
  }

  let hasAccess = false;

  // Verificar acceso a módulo
  if (module) {
    hasAccess = hasModuleAccess(module);
  }
  // Verificar permiso único
  else if (permission) {
    hasAccess = hasPermission(permission);
  }
  // Verificar múltiples permisos
  else if (permissions && permissions.length > 0) {
    hasAccess = requireAll 
      ? hasAllPermissions(permissions)
      : hasAnyPermission(permissions);
  }
  // Si no se especifica nada, denegar acceso
  else {
    hasAccess = false;
  }

  if (!hasAccess) {
    return fallback ? <>{fallback}</> : <Navigate to="/no-access" replace />;
  }

  return <>{children}</>;
}

interface PermissionGateProps {
  children: ReactNode;
  permission?: string;
  permissions?: string[];
  module?: string;
  requireAll?: boolean;
  fallback?: ReactNode;
  showFallback?: boolean; // Si es true, muestra el fallback; si es false, no renderiza nada
}

/**
 * Componente para renderizado condicional basado en permisos
 * Similar a RequirePermission pero no redirige, solo oculta/muestra contenido
 * 
 * Ejemplo:
 * <PermissionGate permission="users.delete">
 *   <DeleteButton />
 * </PermissionGate>
 */
export function PermissionGate({
  children,
  permission,
  permissions,
  module,
  requireAll = false,
  fallback,
  showFallback = true
}: PermissionGateProps) {
  const {
    hasPermission,
    hasModuleAccess,
    hasAnyPermission,
    hasAllPermissions,
    loading
  } = usePermissions();

  if (loading) {
    return null;
  }

  let hasAccess = false;

  if (module) {
    hasAccess = hasModuleAccess(module);
  } else if (permission) {
    hasAccess = hasPermission(permission);
  } else if (permissions && permissions.length > 0) {
    hasAccess = requireAll 
      ? hasAllPermissions(permissions)
      : hasAnyPermission(permissions);
  }

  if (!hasAccess) {
    return showFallback && fallback ? <>{fallback}</> : null;
  }

  return <>{children}</>;
}
