import React from 'react';
import { Navigate } from 'react-router-dom';
import { usePermissions } from '../../hooks/usePermissions';
import LoadingSpinner from '../ui/LoadingSpinner';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredPermissions?: string[]; // Permisos requeridos
  requiredModule?: string; // Módulo requerido
  requireAll?: boolean; // Si es true, requiere TODOS los permisos
  redirectTo?: string; // A dónde redirigir si no tiene acceso (default: "/")
}

/**
 * Componente para proteger rutas completas
 * Si el usuario no tiene permisos, redirige a otra página
 * (por defecto a Home, no a "Acceso Denegado")
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredPermissions = [],
  requiredModule,
  requireAll = false,
  redirectTo = '/',
}) => {
  const { hasModuleAccess, hasAnyPermission, hasAllPermissions, loading } = usePermissions();

  // Mostrar spinner mientras carga
  if (loading) {
    return <LoadingSpinner />;
  }

  // Verificar acceso al módulo si se especificó
  if (requiredModule && !hasModuleAccess(requiredModule)) {
    return <Navigate to={redirectTo} replace />;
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

  // Si no tiene acceso, redirigir
  if (!hasAccess) {
    return <Navigate to={redirectTo} replace />;
  }

  // Si tiene acceso, mostrar el contenido
  return <>{children}</>;
};
