// src/services/roleService.ts
import { api } from '../api/api';
import type { Roles } from '../types';
import { permissionService } from './permissionService';

// DTO para crear rol
interface CreateRoleDto {
  name: string;
  description?: string | null;
  permissionIds: string[];
}

// DTO para actualizar rol
interface UpdateRoleDto {
  name: string;
  description?: string | null;
  permissionIds: string[];
  rowVersion?: string; // Para manejar concurrencia optimista
}

export const roleService = {
  async getRoles(): Promise<Roles[]> {
    const response = await api.get('/Roles');
    if (!response.ok) throw new Error('Error al obtener roles');
    return await response.json();
  },

  /**
   * Crear rol con permisos usando el DTO correcto
   */
  async createRole(roleData: { name: string; description?: string }, permissionIds: string[] = []): Promise<Roles> {
    // Eliminar duplicados
    const uniquePermissionIds = [...new Set(permissionIds)];
    
    const createDto: CreateRoleDto = {
      name: roleData.name,
      description: roleData.description || null,
      permissionIds: uniquePermissionIds
    };

    const response = await api.post('/Roles', createDto);
    
    if (!response.ok) {
      let errorMessage = 'Error al crear rol';
      
      try {
        const errorData = await response.text();
        if (response.status === 400) {
          if (errorData.includes('name already exists')) {
            errorMessage = 'Ya existe un rol con ese nombre';
          } else if (errorData.includes('invalid permissions')) {
            errorMessage = 'Algunos permisos seleccionados no son válidos';
          } else {
            errorMessage = 'Datos inválidos. Verifica el nombre del rol y los permisos.';
          }
        } else {
          errorMessage = `Error ${response.status}: ${errorData || response.statusText}`;
        }
      } catch (parseError) {
        errorMessage = `Error ${response.status}: ${response.statusText}`;
      }
      
      throw new Error(errorMessage);
    }
    
    return await response.json();
  },

  /**
   * Obtener un rol específico
   */
  async getRole(id: string): Promise<any> {
    const response = await api.get(`/Roles/${id}`);
    if (!response.ok) throw new Error('Error al obtener rol');
    return await response.json();
  },

  /**
   * Actualizar rol con permisos usando el DTO correcto y retry logic
   */
  async updateRole(id: string, roleData: { name: string; description?: string }, permissionIds: string[] = []): Promise<Roles> {
    const maxRetries = 3;
    let lastError: Error = new Error('Error desconocido');

    // Eliminar duplicados
    const uniquePermissionIds = [...new Set(permissionIds)];

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        // Obtener datos actuales del rol para el RowVersion
        const currentRole = await this.getRole(id);
        
        const updateDto: UpdateRoleDto = {
          name: roleData.name,
          description: roleData.description || null,
          permissionIds: uniquePermissionIds,
          rowVersion: currentRole.rowVersion // Incluir RowVersion si existe
        };

        const response = await api.put(`/Roles/${id}`, updateDto);
        
        if (!response.ok) {
          const errorData = await response.text();
          
          // Si es un error de concurrencia y no es el último intento, reintentar
          if (errorData.includes('DbUpdateConcurrencyException') && attempt < maxRetries) {
            await new Promise(resolve => setTimeout(resolve, 500 * attempt)); // Espera incremental
            continue;
          }
          
          // Manejar otros errores específicos
          let errorMessage = 'Error al actualizar rol';
          if (errorData.includes('DbUpdateConcurrencyException')) {
            errorMessage = 'El rol fue modificado por otro usuario. Se recargará la página automáticamente.';
          } else if (response.status === 404) {
            errorMessage = 'El rol no existe o fue eliminado.';
          } else if (response.status === 400) {
            if (errorData.includes('name already exists')) {
              errorMessage = 'Ya existe un rol con ese nombre';
            } else if (errorData.includes('invalid permissions')) {
              errorMessage = 'Algunos permisos seleccionados no son válidos';
            } else {
              errorMessage = 'Datos inválidos. Verifica el nombre del rol y los permisos.';
            }
          } else {
            errorMessage = `Error ${response.status}: ${errorData || response.statusText}`;
          }
          
          throw new Error(errorMessage);
        }
        
        // Si llegamos aquí, la actualización fue exitosa
        return await response.json();
        
      } catch (error: any) {
        lastError = error;
        
        // Si es un error de obtener el rol actual, probablemente no existe
        if (error.message?.includes('Error al obtener rol')) {
          throw new Error('El rol no existe o fue eliminado.');
        }
        
        // Si es el último intento o no es un error de concurrencia, lanzar el error
        if (attempt === maxRetries || !error.message?.includes('DbUpdateConcurrencyException')) {
          throw error;
        }
        
        await new Promise(resolve => setTimeout(resolve, 500 * attempt));
      }
    }
    
    throw lastError;
  },

  /**
   * Obtiene los permisos actuales de un rol
   * @param roleId - ID del rol
   */
  async getRolePermissions(roleId: string): Promise<string[]> {
    const rolePermissions = await permissionService.getRolePermissionsByRoleId(roleId);
    return rolePermissions.map(rp => rp.permissionId);
  },

  // Métodos legacy para compatibilidad (opcional)
  /**
   * @deprecated Usar createRole con permissionIds directamente
   */
  async assignPermissionsToRole(roleId: string, permissionIds: string[]): Promise<void> {
    const promises = permissionIds.map(permissionId =>
      permissionService.assignPermissionToRole(roleId, permissionId)
    );
    await Promise.all(promises);
  },

  /**
   * @deprecated Usar updateRole con permissionIds directamente
   */
  async updateRolePermissions(roleId: string, newPermissionIds: string[]): Promise<void> {
    // Obtener permisos actuales
    const currentRolePermissions = await permissionService.getRolePermissionsByRoleId(roleId);
    
    // Remover todos los permisos actuales
    const removePromises = currentRolePermissions.map(rp =>
      permissionService.removePermissionFromRole(rp.idRolePermission)
    );
    await Promise.all(removePromises);

    // Asignar nuevos permisos
    if (newPermissionIds.length > 0) {
      await this.assignPermissionsToRole(roleId, newPermissionIds);
    }
  },
};
