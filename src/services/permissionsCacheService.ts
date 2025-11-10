import type { Permission, Module, PermissionsCache } from '../interfaces/Permission';



// Cache con TTL de 5 minutos
const CACHE_TTL = 5 * 60 * 1000; // 5 minutos
const permissionsCache: PermissionsCache = {};

// Promesas en curso para evitar duplicados
const loadingPromises: { [roleKey: string]: Promise<{ permissions: Permission[]; modules: Module[] }> } = {};

export const permissionsCacheService = {
  /**
   * Obtiene permisos del cache o los carga si no existen
   */
  getPermissions: async (roleKey: string, loader: () => Promise<{ permissions: Permission[]; modules: Module[] }>) => {
    const now = Date.now();
    const cached = permissionsCache[roleKey];

    // Si existe en cache y no ha expirado, devolverlo
    if (cached && (now - cached.timestamp) < CACHE_TTL && !cached.loading) {
      return {
        permissions: cached.permissions,
        modules: cached.modules,
        fromCache: true
      };
    }

    // Si ya hay una carga en progreso, esperar a que termine
    if (roleKey in loadingPromises) {
      const result = await loadingPromises[roleKey];
      return { ...result, fromCache: false };
    }

    // Marcar como cargando
    if (cached) {
      cached.loading = true;
    } else {
      permissionsCache[roleKey] = {
        permissions: [],
        modules: [],
        rolePermissions: [],
        timestamp: 0,
        loading: true
      };
    }

    // Crear promesa de carga
    const loadingPromise = loader().then(result => {
      // Guardar en caché
      permissionsCache[roleKey] = {
        permissions: result.permissions,
        modules: result.modules,
        rolePermissions: [],
        timestamp: Date.now(),
        loading: false
      };

      // Limpiar promesa
      delete loadingPromises[roleKey];

      return result;
    }).catch(error => {
      // En caso de error, limpiar cache y promesa
      delete permissionsCache[roleKey];
      delete loadingPromises[roleKey];
      throw error;
    });

    // Guardar promesa
    loadingPromises[roleKey] = loadingPromise;

    const result = await loadingPromise;
    return { ...result, fromCache: false };
  },

  /**
   * Limpia el cache para un rol específico
   */
  clearCache: (roleKey: string) => {
    delete permissionsCache[roleKey];
    delete loadingPromises[roleKey];
  },

  /**
   * Limpia todo el cache
   */
  clearAllCache: () => {
    Object.keys(permissionsCache).forEach(key => {
      delete permissionsCache[key];
    });
    Object.keys(loadingPromises).forEach(key => {
      delete loadingPromises[key];
    });
  },

  /**
   * Verifica si un rol está en cache y es válido
   */
  isCached: (roleKey: string): boolean => {
    const cached = permissionsCache[roleKey];
    if (!cached) return false;
    
    const now = Date.now();
    return (now - cached.timestamp) < CACHE_TTL && !cached.loading;
  },

  /**
   * Obtiene estadísticas del cache
   */
  getCacheStats: () => {
    const entries = Object.keys(permissionsCache).length;
    const loadingCount = Object.keys(loadingPromises).length;
    return { entries, loadingCount };
  }
};