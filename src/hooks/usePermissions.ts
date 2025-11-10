import { useState, useEffect, useCallback, useRef } from 'react';
import { permissionService } from '../services/permissionService';
import { permissionsCacheService } from '../services/permissionsCacheService';
import { useAuth } from '../context/AuthContext';
import type { Permission, Module } from '../interfaces/Permission';

export function usePermissions(roleIdOrName?: string) {
  const { user } = useAuth();
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Ref para evitar efectos duplicados
  const isLoadingRef = useRef(false);
  
  // Si se proporciona roleIdOrName, úsalo; si no, usa roleId o role del usuario
  const effectiveRoleIdentifier = roleIdOrName || user?.roleId || user?.role;

  // Cargar permisos y módulos con cache
  const loadPermissions = useCallback(async () => {
    if (!effectiveRoleIdentifier) {
      setLoading(false);
      return;
    }

    // Evitar cargas duplicadas
    if (isLoadingRef.current) {
      return;
    }

    isLoadingRef.current = true;
    setLoading(true);
    setError(null);

    try {
      const result = await permissionsCacheService.getPermissions(
        effectiveRoleIdentifier,
        async () => {
          const [userPermissions, userModules] = await Promise.all([
            permissionService.getPermissionsForRole(effectiveRoleIdentifier),
            permissionService.getModulesWithPermissionsForRole(effectiveRoleIdentifier)
          ]);
          return { permissions: userPermissions, modules: userModules };
        }
      );

      setPermissions(result.permissions);
      setModules(result.modules);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar permisos';
      setError(errorMessage);
    } finally {
      setLoading(false);
      isLoadingRef.current = false;
    }
  }, [effectiveRoleIdentifier]);

  useEffect(() => {
    loadPermissions();
  }, [loadPermissions]);

  // Verificar si tiene un permiso específico
  const hasPermission = useCallback((permissionName: string): boolean => {
    return permissions.some(p => p.name === permissionName);
  }, [permissions]);

  // Verificar si tiene acceso a un módulo
  const hasModuleAccess = useCallback((moduleName: string): boolean => {
    return modules.some(m => m.name === moduleName);
  }, [modules]);

  // Verificar si tiene alguno de los permisos
  const hasAnyPermission = useCallback((permissionNames: string[]): boolean => {
    return permissionNames.some(name => hasPermission(name));
  }, [hasPermission]);

  // Verificar si tiene todos los permisos
  const hasAllPermissions = useCallback((permissionNames: string[]): boolean => {
    return permissionNames.every(name => hasPermission(name));
  }, [hasPermission]);

  // Obtener permisos por módulo
  const getPermissionsByModule = useCallback((moduleName: string): Permission[] => {
    const module = modules.find(m => m.name === moduleName);
    return module?.permissions || [];
  }, [modules]);

  return {
    permissions,
    modules,
    loading,
    error,
    hasPermission,
    hasModuleAccess,
    hasAnyPermission,
    hasAllPermissions,
    getPermissionsByModule,
    reload: loadPermissions,
    clearCache: () => {
      if (effectiveRoleIdentifier) {
        permissionsCacheService.clearCache(effectiveRoleIdentifier);
        loadPermissions();
      }
    }
  };
}
