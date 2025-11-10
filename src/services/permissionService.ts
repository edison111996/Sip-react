import type { Permission, Module, RolePermission } from '../interfaces/Permission';
import { api } from '../api/api';

// No agregamos /api aquí porque api.ts ya lo agrega
const BASE_URL = '';

export const permissionService = {
  // ============= PERMISSIONS =============
  getAllPermissions: async (): Promise<Permission[]> => {
    const response = await api.get(`${BASE_URL}/Permissions`);
    if (!response.ok) throw new Error('Error al obtener permisos');
    return response.json();
  },

  getPermissionById: async (id: string): Promise<Permission> => {
    const response = await api.get(`${BASE_URL}/Permissions/${id}`);
    if (!response.ok) throw new Error('Error al obtener permiso');
    return response.json();
  },

  createPermission: async (permission: Omit<Permission, 'idPermission' | 'createdAt'>): Promise<Permission> => {
    const response = await api.post(`${BASE_URL}/Permissions`, permission);
    if (!response.ok) throw new Error('Error al crear permiso');
    return response.json();
  },

  updatePermission: async (id: string, permission: Partial<Permission>): Promise<Permission> => {
    const response = await api.put(`${BASE_URL}/Permissions/${id}`, permission);
    if (!response.ok) throw new Error('Error al actualizar permiso');
    return response.json();
  },

  deletePermission: async (id: string): Promise<void> => {
    const response = await api.delete(`${BASE_URL}/Permissions/${id}`);
    if (!response.ok) throw new Error('Error al eliminar permiso');
  },

  // ============= MODULES =============
  getAllModules: async (): Promise<Module[]> => {
    const response = await api.get(`${BASE_URL}/Modules`);
    if (!response.ok) throw new Error('Error al obtener módulos');
    return response.json();
  },

  getModuleById: async (id: string): Promise<Module> => {
    const response = await api.get(`${BASE_URL}/Modules/${id}`);
    if (!response.ok) throw new Error('Error al obtener módulo');
    return response.json();
  },

  getModuleWithPermissions: async (id: string): Promise<Module> => {
    const response = await api.get(`${BASE_URL}/Modules/${id}`);
    if (!response.ok) throw new Error('Error al obtener módulo con permisos');
    return response.json();
  },

  createModule: async (module: Omit<Module, 'idModule'>): Promise<Module> => {
    const response = await api.post(`${BASE_URL}/Modules`, module);
    if (!response.ok) throw new Error('Error al crear módulo');
    return response.json();
  },

  updateModule: async (id: string, module: Partial<Module>): Promise<Module> => {
    const response = await api.put(`${BASE_URL}/Modules/${id}`, module);
    if (!response.ok) throw new Error('Error al actualizar módulo');
    return response.json();
  },

  deleteModule: async (id: string): Promise<void> => {
    const response = await api.delete(`${BASE_URL}/Modules/${id}`);
    if (!response.ok) throw new Error('Error al eliminar módulo');
  },

  // ============= ROLE PERMISSIONS =============
  getAllRolePermissions: async (): Promise<RolePermission[]> => {
    const response = await api.get(`${BASE_URL}/RolePermissions`);
    if (!response.ok) throw new Error('Error al obtener asignaciones de permisos');
    return response.json();
  },

  getRolePermissionsByRoleId: async (roleId: string): Promise<RolePermission[]> => {
    const response = await api.get(`${BASE_URL}/RolePermissions?roleId=${roleId}`);
    if (!response.ok) throw new Error('Error al obtener permisos del rol');
    return response.json();
  },

  /**
   * Obtiene los role permissions filtrando por nombre de rol
   */
  getRolePermissionsByRoleName: async (roleName: string): Promise<RolePermission[]> => {
    // Primero obtenemos todos los roles para encontrar el ID
    const rolesResponse = await api.get(`${BASE_URL}/Roles`);
    if (!rolesResponse.ok) throw new Error('Error al obtener roles');
    const roles = await rolesResponse.json();
    
    const role = roles.find((r: any) => r.name === roleName);
    if (!role) throw new Error(`Rol "${roleName}" no encontrado`);
    
    return permissionService.getRolePermissionsByRoleId(role.idRole);
  },

  assignPermissionToRole: async (roleId: string, permissionId: string): Promise<RolePermission> => {
    const response = await api.post(`${BASE_URL}/RolePermissions`, { roleId, permissionId });
    if (!response.ok) throw new Error('Error al asignar permiso al rol');
    return response.json();
  },

  removePermissionFromRole: async (rolePermissionId: string): Promise<void> => {
    const response = await api.delete(`${BASE_URL}/RolePermissions/${rolePermissionId}`);
    if (!response.ok) throw new Error('Error al remover permiso del rol');
  },

  // ============= HELPER METHODS =============
  /**
   * Obtiene todos los permisos de un rol específico con información completa
   * Acepta tanto roleId (GUID) como roleName (string)
   * ACTUALIZADO: Usa el endpoint correcto que retorna solo permisos asignados
   */
  getPermissionsForRole: async (roleIdOrName: string): Promise<Permission[]> => {
    // Detectar si es un GUID o un nombre
    const isGuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(roleIdOrName);
    
    let roleId = roleIdOrName;
    
    // Si es un nombre, obtener el ID del rol
    if (!isGuid) {
      const rolesResponse = await api.get(`${BASE_URL}/Roles`);
      if (!rolesResponse.ok) throw new Error('Error al obtener roles');
      const roles = await rolesResponse.json();
      
      const role = roles.find((r: any) => r.name === roleIdOrName);
      if (!role) throw new Error(`Rol "${roleIdOrName}" no encontrado`);
      roleId = role.idRole;
    }
    
    // Obtener el rol completo con sus permisos asignados
    const response = await api.get(`${BASE_URL}/Roles/${roleId}`);
    if (!response.ok) throw new Error('Error al obtener permisos del rol');
    
    const roleData = await response.json();
    
    // Si el backend retorna permissions directamente
    if (roleData.permissions && Array.isArray(roleData.permissions)) {
      return roleData.permissions;
    }
    
    // Si el backend retorna modules con permissions anidados
    if (roleData.modules && Array.isArray(roleData.modules)) {
      const allPermissions: Permission[] = [];
      roleData.modules.forEach((module: any) => {
        if (module.permissions && Array.isArray(module.permissions)) {
          module.permissions.forEach((perm: any) => {
            if (perm.isAssigned) {
              allPermissions.push({
                idPermission: perm.idPermission,
                name: perm.name,
                description: perm.description,
                moduleId: perm.moduleId || module.idModule
              });
            }
          });
        }
      });
      return allPermissions;
    }
    
    // Fallback al método anterior si el formato no coincide
    const rolePermissions = await permissionService.getRolePermissionsByRoleId(roleId);
    const permissionIds = rolePermissions.map(rp => rp.permissionId);
    const allPermissions = await permissionService.getAllPermissions();
    return allPermissions.filter(p => permissionIds.includes(p.idPermission));
  },

  /**
   * Obtiene módulos con sus permisos asociados para un rol específico
   * Acepta tanto roleId (GUID) como roleName (string)
   * ACTUALIZADO: Usa el endpoint correcto que retorna solo permisos asignados
   */
  getModulesWithPermissionsForRole: async (roleIdOrName: string): Promise<Module[]> => {
    // Detectar si es un GUID o un nombre
    const isGuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(roleIdOrName);
    
    let roleId = roleIdOrName;
    
    // Si es un nombre, obtener el ID del rol
    if (!isGuid) {
      const rolesResponse = await api.get(`${BASE_URL}/Roles`);
      if (!rolesResponse.ok) throw new Error('Error al obtener roles');
      const roles = await rolesResponse.json();
      
      const role = roles.find((r: any) => r.name === roleIdOrName);
      if (!role) throw new Error(`Rol "${roleIdOrName}" no encontrado`);
      roleId = role.idRole;
    }
    
    // Obtener el rol completo con sus módulos y permisos asignados
    const response = await api.get(`${BASE_URL}/Roles/${roleId}`);
    if (!response.ok) throw new Error('Error al obtener módulos del rol');
    
    const roleData = await response.json();
    
    // Si el backend retorna modules con permissions anidados
    if (roleData.modules && Array.isArray(roleData.modules)) {
      return roleData.modules.map((module: any) => ({
        idModule: module.idModule,
        name: module.moduleName || module.name,
        description: module.moduleDescription || module.description,
        permissions: (module.permissions || [])
          .filter((perm: any) => perm.isAssigned)
          .map((perm: any) => ({
            idPermission: perm.idPermission,
            name: perm.name,
            description: perm.description,
            moduleId: perm.moduleId || module.idModule
          }))
      })).filter((m: any) => m.permissions && m.permissions.length > 0);
    }
    
    // Fallback al método anterior si el formato no coincide
    const rolePermissions = await permissionService.getRolePermissionsByRoleId(roleId);
    const [modules, allPermissions] = await Promise.all([
      permissionService.getAllModules(),
      permissionService.getAllPermissions()
    ]);

    const permissionIds = new Set(rolePermissions.map(rp => rp.permissionId));
    
    return modules.map(module => ({
      ...module,
      permissions: allPermissions.filter(
        p => p.moduleId === module.idModule && permissionIds.has(p.idPermission)
      )
    })).filter(m => m.permissions && m.permissions.length > 0);
  },

  /**
   * Verifica si un rol tiene un permiso específico
   * Acepta tanto roleId (GUID) como roleName (string)
   */
  hasPermission: async (roleIdOrName: string, permissionName: string): Promise<boolean> => {
    try {
      const permissions = await permissionService.getPermissionsForRole(roleIdOrName);
      return permissions.some(p => p.name === permissionName);
    } catch (error) {
      console.error('Error verificando permiso:', error);
      return false;
    }
  },

  /**
   * Verifica si un rol tiene acceso a un módulo específico
   * Acepta tanto roleId (GUID) como roleName (string)
   */
  hasModuleAccess: async (roleIdOrName: string, moduleName: string): Promise<boolean> => {
    try {
      const modules = await permissionService.getModulesWithPermissionsForRole(roleIdOrName);
      return modules.some(m => m.name === moduleName);
    } catch (error) {
      console.error('Error verificando acceso a módulo:', error);
      return false;
    }
  }
};
