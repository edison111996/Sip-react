import { useState, useEffect } from 'react';
import { permissionService } from '../services/permissionService';
import type { Permission, Module } from '../types';

/**
 * Hook para obtener TODOS los permisos y módulos disponibles en el sistema
 * (no solo los del usuario actual)
 */
export const useAllPermissions = () => {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [perms, mods] = await Promise.all([
        permissionService.getAllPermissions(),
        permissionService.getAllModules()
      ]);
      setPermissions(perms);
      setModules(mods);
    } catch (err: any) {
      setError(err.message || 'Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  /**
   * Filtra permisos por módulo
   * @param moduleId - ID del módulo. Si es null, retorna todos los permisos
   */
  const getPermissionsByModule = (moduleId: string | null): Permission[] => {
    if (!moduleId) return permissions;
    return permissions.filter(p => p.moduleId === moduleId);
  };

  return {
    permissions,
    modules,
    loading,
    error,
    refetch: fetchData,
    getPermissionsByModule
  };
};
