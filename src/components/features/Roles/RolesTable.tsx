import React from 'react';
import type { RolesTableProps } from '../../../interfaces/Role';
import { Button } from '../../ui/Button';
import { PermissionGate } from '../../security/RequirePermission';

export const RolesTable: React.FC<RolesTableProps> = ({ 
  roles, 
  onEdit
}) => {
  // Agrupar módulos únicos para cada rol
  const getRoleModules = (role: any) => {
    if (!role.permissions || role.permissions.length === 0) return [];
    
    const moduleMap = new Map();
    role.permissions.forEach((perm: any) => {
      if (perm.moduleId && perm.moduleName) {
        moduleMap.set(perm.moduleId, perm.moduleName);
      }
    });
    
    return Array.from(moduleMap.entries()).map(([id, name]) => ({ idModule: id, name }));
  };

  return (
    <div className="overflow-x-auto shadow-sm rounded-lg border border-gray-200">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 xl:px-8 2xl:px-10 py-3 xl:py-4 2xl:py-5 text-left text-xs xl:text-sm 2xl:text-base font-medium text-gray-500 uppercase tracking-wider">
              Nombre del Rol
            </th>
            <th className="px-6 xl:px-8 2xl:px-10 py-3 xl:py-4 2xl:py-5 text-left text-xs xl:text-sm 2xl:text-base font-medium text-gray-500 uppercase tracking-wider">
              Módulos
            </th>
            <th className="px-6 xl:px-8 2xl:px-10 py-3 xl:py-4 2xl:py-5 text-left text-xs xl:text-sm 2xl:text-base font-medium text-gray-500 uppercase tracking-wider">
              Permisos 
            </th>
            <th className="px-6 xl:px-8 2xl:px-10 py-3 xl:py-4 2xl:py-5 text-right text-xs xl:text-sm 2xl:text-base font-medium text-gray-500 uppercase tracking-wider">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {roles.map((role) => {
            const roleModules = getRoleModules(role);
            const rolePermissions = role.permissions || [];
            
            return (
              <tr 
                key={role.idRole}
                className="hover:bg-gray-50 transition-colors"
              >
                {/* Nombre del Rol */}
                <td className="px-6 xl:px-8 2xl:px-10 py-4 xl:py-5 2xl:py-6 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10 xl:h-12 xl:w-12 2xl:h-14 2xl:w-14 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold text-sm xl:text-base 2xl:text-lg">
                        {role.name.substring(0, 2).toUpperCase()}
                      </span>
                    </div>
                    <div className="ml-4 xl:ml-5 2xl:ml-6">
                      <div className="text-sm xl:text-base 2xl:text-lg font-medium text-gray-900">
                        {role.name}
                      </div>
                    </div>
                  </div>
                </td>

                {/* Módulos */}
                <td className="px-6 xl:px-8 2xl:px-10 py-4 xl:py-5 2xl:py-6">
                  {roleModules.length > 0 ? (
                    <div className="flex flex-wrap gap-1 xl:gap-2">
                      {roleModules.map((module) => (
                        <span 
                          key={module.idModule}
                          className="inline-flex items-center px-2 xl:px-3 py-1 rounded-full text-xs xl:text-sm font-medium bg-blue-100 text-blue-800"
                        >
                          {module.name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs xl:text-sm text-gray-400 italic">
                      Sin módulos
                    </span>
                  )}
                </td>

                {/* Permisos */}
                <td className="px-6 xl:px-8 2xl:px-10 py-4 xl:py-5 2xl:py-6">
                  {rolePermissions.length > 0 ? (
                    <div className="flex flex-wrap gap-1 xl:gap-2">
                      {rolePermissions.slice(0, 3).map((permission) => (
                        <span 
                          key={permission.idPermission}
                          className="inline-flex items-center px-2 xl:px-3 py-1 rounded-full text-xs xl:text-sm font-medium bg-green-100 text-green-800"
                          title={permission.description}
                        >
                          {permission.name}
                        </span>
                      ))}
                      {rolePermissions.length > 3 && (
                        <span 
                          className="inline-flex items-center px-2 xl:px-3 py-1 rounded-full text-xs xl:text-sm font-medium bg-gray-100 text-gray-700"
                          title={`${rolePermissions.length - 3} permisos más`}
                        >
                          +{rolePermissions.length - 3}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs xl:text-sm text-gray-400 italic">
                      Sin permisos
                    </span>
                  )}
                </td>

                {/* Acciones */}
                <td className="px-6 xl:px-8 2xl:px-10 py-4 xl:py-5 2xl:py-6 whitespace-nowrap text-right text-sm xl:text-base 2xl:text-lg font-medium space-x-2 xl:space-x-3 2xl:space-x-4">
                  <PermissionGate permissions={["roles.edit", "Editar Rol"]}>
                    <Button
                      variant="secondary"
                      onClick={() => onEdit(role)}
                      className="inline-flex items-center"
                    >
                      ✏️ Editar
                    </Button>
                  </PermissionGate>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};